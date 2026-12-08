import { NextResponse } from "next/server"
import { z } from "zod"

import { prisma } from "@/lib/prisma"

const querySchema = z.object({ countryCode: z.string().length(2) })

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams))

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Pedido inválido" },
      { status: 400 }
    )
  }

  try {
    const data = await prisma.region.findMany({
      where: { countryCode: parsed.data.countryCode },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    })

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { success: false, error: "Erro interno" },
      { status: 500 }
    )
  }
}