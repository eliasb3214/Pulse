import { NextResponse } from "next/server";
import prisma from "../../../../lib/prisma";
import { createSasUrl } from "../../../../lib/blob";

type Params = { params: Promise<{ id: string }> };

/**
 * GET - Fetch a customer by ID with signed profile picture URL if present.
 */
export async function GET(
  _request: Request,
  { params }: Params
): Promise<Response> {
  try {
    const { id: customerId } = await params;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    if (customer.profilePictureUrl) {
      return NextResponse.json({
        ...customer,
        profilePictureUrl: createSasUrl(customer.profilePictureUrl),
      });
    }

    return NextResponse.json(customer);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch customer",
      },
      { status: 500 }
    );
  }
}
