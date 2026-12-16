"use server"

import { getTranslations } from "next-intl/server"

import {
  RESEND_COOLDOWN_SECONDS,
  getPendingVerification,
  setPendingVerification,
} from "@/lib/cookies/pending-verification"
import { createClient } from "@/lib/supabase/server"

import type { ResendCodeResult } from "@/types/action-result-type"
import type { Locale } from "@/types/next-intl-type"

export async function resendCodeAction(
  locale: Locale
): Promise<ResendCodeResult> {
  const t = await getTranslations({
    locale,
    namespace: "auth.messages",
  })

  const pending = await getPendingVerification()

  if (!pending) {
    return { success: false as const, error: t("sessionExpired") }
  }

  const wait = Math.ceil((pending.resendAvailableAt - Date.now()) / 1000)

  if (wait > 0) {
    return {
      success: false as const,
      error: t("waitAskEmail"),
      values: { retryAfter: wait },
    }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: pending.email,
  })

  if (error) {
    if (error.code === "over_email_send_rate_limit") {
      const seconds = Number(error.message.match(/(\d+) seconds/)?.[1] ?? 60)

      await setPendingVerification(pending.email, seconds)

      return {
        success: false as const,
        error: t("overEmailSendRateLimit"),
        values: { retryAfter: seconds },
      }
    }

    console.error("resend error:", error)

    return {
      success: false as const,
      error: t("errorSendindCode"),
    }
  }

  await setPendingVerification(pending.email)

  return {
    success: true as const,
    data: { retryAfter: RESEND_COOLDOWN_SECONDS },
    message: t("successResendCode"),
  }
}
