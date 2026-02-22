/**
 * Single List API - Fetch, update, or delete a list by id
 */
import { NextRequest } from "next/server";
import prisma from "../../../../lib/prisma";

type Params = { params: Promise<{ id: string }> };

/**
 * GET - Fetch a single list by id.
 */
export async function GET(
  _request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;

  const list = await prisma.customerList.findUnique({
    where: { id },
    include: { listGames: { include: { game: true } } },
  });

  if (!list) {
    return Response.json({ error: "List not found" }, { status: 404 });
  }

  return Response.json(list);
}

/**
 * PATCH - Update a list.
 * Body: { name?: string }
 */
export async function PATCH(
  request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;

  let body: { name?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const list = await prisma.customerList.findUnique({
    where: { id },
  });
  if (!list) {
    return Response.json({ error: "List not found" }, { status: 404 });
  }

  const updates: { name?: string } = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return Response.json({ error: "name must be a non-empty string" }, { status: 400 });
    }
    updates.name = body.name.trim();
  }

  const updated = await prisma.customerList.update({
    where: { id },
    data: updates,
  });

  return Response.json(updated);
}

/**
 * DELETE - Delete a list.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;

  const list = await prisma.customerList.findUnique({
    where: { id },
  });
  if (!list) {
    return Response.json({ error: "List not found" }, { status: 404 });
  }

  await prisma.customerList.delete({
    where: { id },
  });

  return Response.json({ ok: true });
}
