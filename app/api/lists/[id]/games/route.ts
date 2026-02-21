/**
 * List Games API - Add/remove games from a customer list
 * POST: add game (409 if already in list). DELETE: remove game by ?gameId=
 */
import { NextRequest } from "next/server";
import prisma from "../../../../../lib/prisma";

type Params = { params: Promise<{ id: string }> };

/**
 * POST - Add a game to the list.
 * Body: { gameId: number }
 */
export async function POST(
  request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id: listId } = await params;

  let body: { gameId?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const gameId = body.gameId;
  if (typeof gameId !== "number" || !Number.isInteger(gameId) || gameId < 1) {
    return Response.json(
      { error: "gameId must be a positive integer" },
      { status: 400 }
    );
  }

  const list = await prisma.customerList.findUnique({
    where: { id: listId },
  });
  if (!list) {
    return Response.json({ error: "List not found" }, { status: 404 });
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
  });
  if (!game) {
    return Response.json({ error: "Game not found" }, { status: 404 });
  }

  try {
    await prisma.listGameItem.create({
      data: { listId, gameId },
    });
  } catch (e) {
    // Handle duplicate add (Unique constraint on listId+gameId)
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Unique constraint")) {
      return Response.json(
        { error: "Game already in list" },
        { status: 409 }
      );
    }
    throw e;
  }

  const listWithGames = await prisma.customerList.findUnique({
    where: { id: listId },
    include: { listGames: { include: { game: true } } },
  });
  return Response.json(listWithGames, { status: 201 });
}

/**
 * DELETE - Remove a game from the list.
 * Query: ?gameId=123
 */
export async function DELETE(
  request: NextRequest,
  { params }: Params
): Promise<Response> {
  const { id: listId } = await params;
  const url = new URL(request.url);
  const gameIdParam = url.searchParams.get("gameId");
  const gameId = gameIdParam ? parseInt(gameIdParam, 10) : NaN;

  if (!Number.isInteger(gameId) || gameId < 1) {
    return Response.json(
      { error: "gameId query param required (positive integer)" },
      { status: 400 }
    );
  }

  const result = await prisma.listGameItem.deleteMany({
    where: { listId, gameId },
  });

  if (result.count === 0) {
    return Response.json(
      { error: "Game not in list" },
      { status: 404 }
    );
  }

  return Response.json({ ok: true });
}
