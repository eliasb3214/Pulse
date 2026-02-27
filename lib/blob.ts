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

/**
 * Extract blob name from full blob URL.
 */
export function getBlobNameFromUrl(
  blobUrl: string,
  containerName: string = storageContainer
) {
  try {
    const url = new URL(blobUrl);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === containerName) return parts.slice(1).join("/");
    return parts[parts.length - 1];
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
  const credentials = parseStorageCredentials(storageConnectionString);
  if (!credentials) throw new Error("Storage credentials invalid");
  const sharedKeyCredential = new StorageSharedKeyCredential(
    credentials.accountName,
    credentials.accountKey
  );
  const blobName = getBlobNameFromUrl(blobUrl);
  const expiresOn = new Date(
    Date.now() + sasExpiryMinutes * 60 * 1000
  );
  const sasToken = generateBlobSASQueryParameters(
    {
      containerName: storageContainer,
      blobName,
      permissions: BlobSASPermissions.parse("r"),
      expiresOn,
    },
    sharedKeyCredential
  ).toString();
  return `${blobUrl}?${sasToken}`;
}
