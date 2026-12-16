"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { createClient } from "@/lib/supabase/server"

import type { RequestPasswordRecoveryState } from "@/types/auth-type"
import type { ActionResult } from "@/types/action-result-type"
import type { Locale } from "@/types/next-intl-type"

const schema = z.email()

export async function requestPasswordRecoveryAction(
  locale: Locale,
  _prevState: RequestPasswordRecoveryState,
  formData: FormData
): Promise<ActionResult<null>> {
  const t = await getTranslations({
    locale,
    namespace: "auth.messages",
  })

  const parsed = schema.safeParse(formData.get("email"))

  if (!parsed.success) {
    return { success: false, error: t("invalidEmailAddress") }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data)

  if (error) {
    console.error("Password recovery error:", error.message)

    if (error.code === "over_email_send_rate_limit") {
      return {
        success: false as const,
        error: t("overEmailSendRateLimit"),
      }
    }

    return {
      success: false as const,
      error: t("sendFailed"),
    }
  }

  return {
    success: true as const,
    data: null,
    message: t("successRecoverPassword"),
  }
}
