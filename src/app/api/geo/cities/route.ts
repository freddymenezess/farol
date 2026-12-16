import { NextResponse } from "next/server"
import { z } from "zod"

import { prisma } from "@/lib/prisma"

const querySchema = z.object({ regionId: z.uuid() })

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams))

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "invalidRequest" },
      { status: 400 }
    )
  }

  try {
    const data = await prisma.city.findMany({
      where: { regionId: parsed.data.regionId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    })
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { success: false, error: "error" },
      { status: 500 }
    )
  }
}