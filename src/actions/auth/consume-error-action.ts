"use server"

import { cookies } from "next/headers"

export async function consumeAuthErrorAction(): Promise<string | null> {
  const cookieStore = await cookies()

  const error = cookieStore.get("auth-error")?.value

  if (error) {
    cookieStore.delete("auth-error")
  }

  return error ?? null
}
