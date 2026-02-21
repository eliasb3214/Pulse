/**
 * Posts API - Customer social posts
 * GET: list posts with signed image URLs. POST: create post (FormData: description, optional title/image).
 */
import { NextRequest } from "next/server";
import prisma from "../../../lib/prisma";
import { uploadBlob, createSasUrl } from "../../../lib/blob";

/**
 * GET - List all posts for a customer.
 * Query: ?customerId=xxx
 */
export async function GET(request: NextRequest): Promise<Response> {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");

  if (!customerId) {
    return Response.json(
      { error: "customerId query param required" },
      { status: 400 }
    );
  }

  const posts = await prisma.customerPost.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
  });

  // Sign image URLs for display
  const postsWithSignedUrls = posts.map((post) => {
    if (post.imageUrl) {
      return { ...post, imageUrl: createSasUrl(post.imageUrl) };
    }
    return post;
  });

  return Response.json(postsWithSignedUrls);
}

/**
 * POST - Create a new post.
 * FormData: description (required), title (optional), image (optional file)
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    const formData = await request.formData();
    const customerId = formData.get("customerId");
    const description = formData.get("description");
    const title = formData.get("title");
    const image = formData.get("image");

    if (!customerId || typeof customerId !== "string") {
      return Response.json(
        { error: "customerId is required" },
        { status: 400 }
      );
    }
    if (!description || typeof description !== "string" || !description.trim()) {
      return Response.json(
        { error: "description is required" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      return Response.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    let imageUrl: string | null = null;
    let imageMime: string | null = null;

    if (image instanceof File && image.size > 0) {
      const arrayBuffer = await image.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const blobName = `posts/${customerId}-${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
      imageUrl = await uploadBlob(
        buffer,
        blobName,
        image.type || "application/octet-stream"
      );
      imageMime = image.type;
    }

    const post = await prisma.customerPost.create({
      data: {
        customerId,
        description: description.trim(),
        title:
          title && typeof title === "string" && title.trim()
            ? title.trim()
            : null,
        imageUrl,
        imageMime,
      },
    });

    const result = post.imageUrl
      ? { ...post, imageUrl: createSasUrl(post.imageUrl) }
      : post;

    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Create post failed",
      },
      { status: 500 }
    );
  }
}
