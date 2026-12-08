"use server"

import { getTranslations } from "next-intl/server"
import { redirect } from "@/i18n/navigation"
import { z } from "zod"

import {
  clearPendingVerification,
  getPendingVerification,
} from "@/lib/cookies/pending-verification"
import { createClient } from "@/lib/supabase/server"
import { ROUTES } from "@/lib/onboarding-steps"

import type { ActionResult } from "@/types/action-result-type"
import type { Locale } from "@/types/next-intl-type"

const schema = z.string().regex(/^\d{6}$/)

export async function verifyCodeAction(
  locale: Locale,
  code: string
): Promise<ActionResult> {
  const t = await getTranslations({
    locale,
    namespace: "CheckEmail.messages",
  })

  const parsed = schema.safeParse(code)

  if (!parsed.success) {
    return { success: false as const, error: t("invalidCode") }
  }

  const pending = await getPendingVerification()

  if (!pending) {
    return { success: false as const, error: t("sessionExpired") }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.verifyOtp({
    email: pending.email,
    token: parsed.data,
    type: "email",
  })

  if (error) {
    return { success: false as const, error: t("invalidCode") }
  }

  await clearPendingVerification()

  redirect({ href: ROUTES.role, locale })
}
