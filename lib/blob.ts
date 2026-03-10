import 'server-only'

import {
  BlobServiceClient,
  StorageSharedKeyCredential,
  BlobSASPermissions,
  generateBlobSASQueryParameters,
} from "@azure/storage-blob";

const storageConnectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const storageContainer =
  process.env.AZURE_STORAGE_CONTAINER_NAME || "orion";
const sasExpiryMinutes = Number(
  process.env.AZURE_STORAGE_SAS_EXP_MINUTES || "15"
);

/**
 * Parse account name and key from Azure Storage connection string.
 */
export function parseStorageCredentials(connectionString: string) {
  const accountNameMatch = connectionString.match(/AccountName=([^;]+)/);
  const accountKeyMatch = connectionString.match(/AccountKey=([^;]+)/);
  if (!accountNameMatch || !accountKeyMatch) return null;
  return { accountName: accountNameMatch[1], accountKey: accountKeyMatch[1] };
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseBlobUrl(blobUrl: string): {
  containerName: string;
  blobName: string;
  baseUrl: string;
} | null {
  try {
    const url = new URL(blobUrl);

    const pathname = url.pathname.startsWith("/")
      ? url.pathname.slice(1)
      : url.pathname;
    const firstSlashIndex = pathname.indexOf("/");
    if (firstSlashIndex === -1) return null;

    const containerName = pathname.slice(0, firstSlashIndex);
    const blobNameEncoded = pathname.slice(firstSlashIndex + 1);
    if (!containerName || !blobNameEncoded) return null;

    // Important: blob URLs are percent-encoded; the SDK expects the original blob name.
    // Decode so SAS signing matches the actual blob name, but preserve path separators.
    const blobName = safeDecodeURIComponent(blobNameEncoded);

    // Strip query/hash so we don't double-sign or keep an expired SAS.
    url.search = "";
    url.hash = "";

    // Keep the original path exactly (including any double slashes) for the returned URL.
    const baseUrl = url.toString();
    return { containerName, blobName, baseUrl };
  } catch {
    return null;
  }
}

/**
 * Extract blob name from full blob URL.
 */
export function getBlobNameFromUrl(
  blobUrl: string,
  containerName: string = storageContainer
) {
  try {
    const parsed = parseBlobUrl(blobUrl);
    if (parsed?.containerName === containerName) return parsed.blobName;
    // If the container doesn't match, still return the blob name from the URL.
    return parsed?.blobName ?? blobUrl;
  } catch {
    return blobUrl;
  }
}

/**
 * Upload a buffer to Azure Blob Storage.
 * @returns The full blob URL.
 */
export async function uploadBlob(
  buffer: Buffer,
  blobName: string,
  contentType: string = "application/octet-stream"
): Promise<string> {
  if (!storageConnectionString) throw new Error("Storage not configured");
  const blobServiceClient =
    BlobServiceClient.fromConnectionString(storageConnectionString);
  const containerClient = blobServiceClient.getContainerClient(storageContainer);
  await containerClient.createIfNotExists();
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  await blockBlobClient.uploadData(buffer, {
    blobHTTPHeaders: { blobContentType: contentType },
  });
  return blockBlobClient.url;
}

/**
 * Create a short-lived SAS URL for reading a blob.
 * When storage is not configured (e.g. AZURE_STORAGE_CONNECTION_STRING missing),
 * returns the original blobUrl so pages can still render; images may not load if
 * the container is private.
 */
export function createSasUrl(blobUrl: string): string {
  if (!storageConnectionString) return blobUrl;
  if (!blobUrl || typeof blobUrl !== "string") return blobUrl;
  if (!blobUrl.includes(".blob.core.windows.net/")) return blobUrl;

  const credentials = parseStorageCredentials(storageConnectionString);
  if (!credentials) throw new Error("Storage credentials invalid");
  const sharedKeyCredential = new StorageSharedKeyCredential(
    credentials.accountName,
    credentials.accountKey
  );
  const parsed = parseBlobUrl(blobUrl);
  if (!parsed) return blobUrl;
  const containerName = parsed?.containerName ?? storageContainer;
  const blobName = parsed?.blobName ?? getBlobNameFromUrl(blobUrl, containerName);
  const expiresOn = new Date(
    Date.now() + sasExpiryMinutes * 60 * 1000
  );
  const sasToken = generateBlobSASQueryParameters(
    {
      containerName,
      blobName,
      permissions: BlobSASPermissions.parse("r"),
      expiresOn,
    },
    sharedKeyCredential
  ).toString();

  return `${parsed.baseUrl}?${sasToken}`;
}
