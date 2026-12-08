import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const supabase = await createClient()
  await supabase.auth.signOut()

  const { searchParams } = new URL(request.url)
  const reason = searchParams.get("reason")
  const target = new URL("/sign/in", request.url)
  if (reason) target.searchParams.set("reason", reason)

  return NextResponse.redirect(target)
}
