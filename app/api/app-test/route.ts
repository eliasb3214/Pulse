import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rows = await prisma.$queryRaw<{ result: number }[]>`SELECT 1 as result`;
    const result = Array.isArray(rows) && rows.length > 0 ? rows[0]?.result : null;

    return NextResponse.json({ ok: true, result, timestamp: new Date().toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
