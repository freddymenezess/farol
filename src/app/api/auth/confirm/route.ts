import { NextResponse } from "next/server"
import { getTranslations } from "next-intl/server"

import { getPathname } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"
import { resolveLocale } from "@/lib/resolve-locale"
import { setPasswordRecovery } from "@/lib/cookies/password-recovery"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)

  const tokenHash = searchParams.get("token_hash")
  const locale = await resolveLocale(searchParams)

  if (tokenHash && searchParams.get("type") === "recovery") {
    const supabase = await createClient()

    const { error } = await supabase.auth.verifyOtp({
      type: "recovery",
      token_hash: tokenHash,
    })

    if (!error) {
      const path = getPathname({
        href: "/password/reset",
        locale,
      })

      await setPasswordRecovery()

      const response = NextResponse.redirect(new URL(path, origin))

      response.cookies.delete("auth-error")

      return response
    }

    console.error("Recovery confirm error:", error.message)
  }

  const t = await getTranslations({
    locale,
    namespace: "auth.messages",
  })

  const path = getPathname({
    href: "/password/recover",
    locale,
  })

  const response = NextResponse.redirect(new URL(path, origin))

  response.cookies.set("auth-error", t("invalidRecoveryLink"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60,
  })

  return response
}
