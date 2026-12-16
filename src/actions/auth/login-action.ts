"use server"

import { getTranslations } from "next-intl/server"

import { createClient } from "@/lib/supabase/server"
import { setPendingVerification } from "@/lib/cookies/pending-verification"
import { loginSchema } from "@/lib/schemas/auth-schema"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { redirect } from "@/i18n/navigation"
import { ROUTES } from "@/lib/utils"

import type { LoginState } from "@/types/auth-type"
import type { Locale } from "@/types/next-intl-type"

export async function signInAction(
  locale: Locale,
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const t = await getTranslations({
    locale,
    namespace: "auth.messages",
  })

  const next = String(formData.get("next"))
  const email = String(formData.get("email") ?? "")

  const parsed = loginSchema.safeParse({
    email,
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return {
      success: false as const,
      error: t("invalidCredentials"),
      values: { email },
    }
  }

  const supabase = await createClient()

  const {
    error,
    data: { user },
  } = await supabase.auth.signInWithPassword(parsed.data)

  if (error || !user) {
    if (error?.code === "email_not_confirmed") {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email,
      })

      if (resendError) {
        console.error(
          "Falha ao reenviar email de confirmação:",
          resendError.message
        )
      }

      await setPendingVerification(email)
      
      redirect({ href: ROUTES.auth.identity, locale })
    }

    console.error("Falha ao fazer login:", error?.message)

    return {
      success: false as const,
      error: t("invalidCredentials"),
      values: { email },
    }
  }

  const href = await resolveDestination(user.id, next)

  redirect({ href, locale })
}