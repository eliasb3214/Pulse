/**
 * Single Post API - Fetch, update, or delete a post by id
 * PATCH accepts FormData (with image) or JSON (description, title only).
 */
import { NextRequest } from "next/server";
import prisma from "../../../../lib/prisma";
import { uploadBlob, createSasUrl } from "../../../../lib/blob";

type Params = { params: Promise<{ id: string }> };

/**
 * GET - Fetch a single post by id with signed image URL if present.
 */
export async function GET(
  _request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;

  const post = await prisma.customerPost.findUnique({
    where: { id },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          email: true,
          profilePictureUrl: true,
        },
      },
      comments: {
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              profilePictureUrl: true,
            },
          },
        },
      },
    },
  });

  if (!post) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  const result = {
    ...post,
    imageUrl: post.imageUrl ? createSasUrl(post.imageUrl) : null,
    customer: {
      ...post.customer,
      profilePictureUrl: post.customer.profilePictureUrl
        ? createSasUrl(post.customer.profilePictureUrl)
        : null,
    },
    comments: post.comments.map((comment) => ({
      ...comment,
      customer: {
        ...comment.customer,
        profilePictureUrl: comment.customer.profilePictureUrl
          ? createSasUrl(comment.customer.profilePictureUrl)
          : null,
      },
    })),
  };

  return Response.json(result);
}

/**
 * PATCH - Update a post.
 * FormData or JSON: description?, title?, image? (file for new image)
 */
export async function PATCH(
  request: NextRequest,
  { params }: Params
): Promise<Response> {
  try {
    const { id } = await params;

    // Support both FormData (image upload) and JSON (description/title only)
    const contentType = request.headers.get("content-type") || "";
    let description: string | undefined;
    let title: string | undefined;
    let image: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const d = formData.get("description");
      const t = formData.get("title");
      const i = formData.get("image");
      description = typeof d === "string" ? d : undefined;
      title = typeof t === "string" ? t : undefined;
      if (i instanceof File && i.size > 0) image = i;
    } else {
      const body = await request.json().catch(() => ({}));
      description = body.description;
      title = body.title;
    }

    const post = await prisma.customerPost.findUnique({
      where: { id },
    });
    if (!post) {
      return Response.json({ error: "Post not found" }, { status: 404 });
    }

    const updates: {
      description?: string;
      title?: string | null;
      imageUrl?: string | null;
      imageMime?: string | null;
    } = {};

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return Response.json(
          { error: "description must be a non-empty string" },
          { status: 400 }
        );
      }
      updates.description = description.trim();
    }
    if (title !== undefined) {
      updates.title =
        typeof title === "string" && title.trim()
          ? title.trim()
          : null;
    }
    if (image) {
      const arrayBuffer = await image.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const safeName = image.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const blobName = `posts/${post.customerId}-${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
      updates.imageUrl = await uploadBlob(
        buffer,
        blobName,
        image.type || "application/octet-stream"
      );
      updates.imageMime = image.type;
    }

    const updated = await prisma.customerPost.update({
      where: { id },
      data: updates,
    });

    const result = updated.imageUrl
      ? { ...updated, imageUrl: createSasUrl(updated.imageUrl) }
      : updated;

    return Response.json(result);
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Update post failed",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Delete a post.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;

  const post = await prisma.customerPost.findUnique({
    where: { id },
  });
  if (!post) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  await prisma.customerPost.delete({
    where: { id },
  });

  return Response.json({ ok: true });
}
