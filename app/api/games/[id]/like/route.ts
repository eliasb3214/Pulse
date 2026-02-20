import prisma from "../../../../../lib/prisma";
import { NextRequest } from "next/server";

type Params = { params: Promise<{ id: string }> };

/**
 * POST - Create a UserGameLike (like a game)
 */
export async function POST(
  request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;
  const gameId = parseInt(id, 10);
  if (isNaN(gameId)) {
    return Response.json({ error: "Invalid game id" }, { status: 400 });
  }

  let body: { customerId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const customerId = body.customerId;
  if (!customerId || typeof customerId !== "string") {
    return Response.json(
      { error: "Missing customerId in request body" },
      { status: 400 }
    );
  }

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    return Response.json({ error: "Game not found" }, { status: 404 });
  }

  try {
    await prisma.userGameLike.create({
      data: { customerId, gameId },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Unique constraint")) {
      return Response.json(
        { error: "Already liked" },
        { status: 409 }
      );
    }
    throw e;
  }

  return Response.json({ ok: true }, { status: 201 });
}

/**
 * DELETE - Remove a UserGameLike (unlike a game)
 */
export async function DELETE(
  _request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id } = await params;
  const gameId = parseInt(id, 10);
  if (isNaN(gameId)) {
    return Response.json({ error: "Invalid game id" }, { status: 400 });
  }

  const url = new URL(_request.url);
  const customerId = url.searchParams.get("customerId");
  if (!customerId) {
    return Response.json(
      { error: "Missing customerId query param" },
      { status: 400 }
    );
  }

  const result = await prisma.userGameLike.deleteMany({
    where: { customerId, gameId },
  });

  if (result.count === 0) {
    return Response.json(
      { error: "Like not found" },
      { status: 404 }
    );
  }

  return Response.json({ ok: true });
}
