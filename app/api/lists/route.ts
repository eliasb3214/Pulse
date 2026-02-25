/**
 * Lists API - Customer custom lists (game collections)
 * GET: list all lists for a customer. POST: create a new list.
 */
import { NextRequest } from "next/server";
import prisma from "../../../lib/prisma";

/**
 * GET - List all lists for a customer.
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

  const lists = await prisma.customerList.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    include: { listGames: { include: { game: true } } },
  });

  return Response.json(lists);
}

/**
 * POST - Create a new list.
 * Body: { customerId: string, name: string }
 */
export async function POST(request: NextRequest): Promise<Response> {
  let body: { customerId?: string; name?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { customerId, name } = body;
  if (!customerId || typeof customerId !== "string") {
    return Response.json(
      { error: "customerId is required" },
      { status: 400 }
    );
  }
  if (!name || typeof name !== "string" || !name.trim()) {
    return Response.json(
      { error: "name is required" },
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

  const list = await prisma.customerList.create({
    data: { customerId, name: name.trim() },
  });

  return Response.json(list, { status: 201 });
}
