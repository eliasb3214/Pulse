import prisma from '../../../lib/prisma'
import { NextResponse } from 'next/server'

/**
 * GET - List all customers.
 */
export async function GET() {
  const users = await prisma.customer.findMany()
  return NextResponse.json(users)
}

/**
 * POST - Validate incoming customer payload (creation currently disabled).
 */
export async function POST(request: Request) {
  const body = await request.json()
  if (!body?.email) {
    return new NextResponse(JSON.stringify({ error: 'email is required' }), { status: 400 })
  }
  // im commenting this part out for now bc its dead code anyway
  // const user = await prisma.customer.create({ data: { email: body.email, name: body.name } })
  // return NextResponse.json(user)
}
