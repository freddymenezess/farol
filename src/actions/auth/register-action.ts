"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { createClient } from "@/lib/supabase/server"
import { setPendingVerification } from "@/lib/cookies/pending-verification"
import { registerSchema } from "@/lib/schemas/auth-schema"
import { redirect } from "@/i18n/navigation"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { ROUTES } from "@/lib/utils"

import type { RegisterState } from "@/types/auth-type"
import type { Locale } from "@/types/next-intl-type"

export async function signUpAction(
  locale: Locale,
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const t = await getTranslations({
    locale,
    namespace: "auth.messages",
  })

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  })

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors

    return {
      success: false as const,
      error: {
        ...(fieldErrors.email && {
          email: fieldErrors.email.map((message) => t(message)),
        }),
        ...(fieldErrors.password && {
          password: fieldErrors.password.map((message) => t(message)),
        }),
        ...(fieldErrors.confirmPassword && {
          confirmPassword: fieldErrors.confirmPassword.map((message) => t(message)),
        }),
      },
        values: {
        email: String(formData.get("email") ?? ""),
      },
    }
  }

  const { email, password } = parsed.data

  const supabase = await createClient()

  const {
    error,
    data: { user, session },
  } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error || !user) {
    console.error("Falha ao se cadastrar:", error?.message)

    return {
      success: false as const,
      error: { signup: [t("registrationFailed")] },
      values: { email },
    }
  }

  if (!session) {
    await setPendingVerification(email)
    redirect({ href: ROUTES.auth.identity, locale })
  }

  const href = await resolveDestination(user.id)

  redirect({ href, locale })
}
