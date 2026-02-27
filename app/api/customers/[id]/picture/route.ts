/**
 * Profile Picture API - Customer avatar upload
 * Accepts multipart form with "image" file, uploads to Azure Blob, updates Customer record.
 */
import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { uploadBlob, createSasUrl } from "../../../../../lib/blob";

type Params = { params: Promise<{ id: string }> };

/**
 * POST - Upload a profile picture for a customer.
 * Expects multipart/form-data with an "image" file field.
 */
export async function POST(
  request: Request,
  { params }: Params
): Promise<Response> {
  try {
    const { id: customerId } = await params;
    const formData = await request.formData();
    const image = formData.get("image");

    // Require a real File (not string or null)
    if (!(image instanceof File)) {
      return NextResponse.json(
        { error: "Missing image file" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const blobName = `customers/${customerId}-${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;

    // Upload to blob storage, update DB, return signed URL
    const blobUrl = await uploadBlob(
      buffer,
      blobName,
      image.type || "application/octet-stream"
    );

    const updated = await prisma.customer.update({
      where: { id: customerId },
      data: {
        profilePictureUrl: blobUrl,
        profilePictureMime: image.type,
      },
    });

    const signedUrl = createSasUrl(blobUrl);

    return NextResponse.json(
      {
        ...updated,
        profilePictureUrl: signedUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Upload failed",
      },
      { status: 500 }
    );
  }
}
