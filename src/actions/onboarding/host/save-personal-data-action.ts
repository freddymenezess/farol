"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { redirect } from "@/i18n/navigation"
import { requireUser } from "@/lib/supabase/user"
import { hostPersonalSchema } from "@/lib/schemas/onboarding/host/personal-data-schema"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { saveHostPersonalData } from "@/services/onboarding/host/save-personal-data-service"

import type { PersonalDataState } from "@/types/onboarding/host-type"
import type { Locale } from "@/types/next-intl-type"

export async function savePersonalDataAction(
  locale: Locale,
  _prevState: PersonalDataState,
  formData: FormData
): Promise<PersonalDataState> {
  const user = await requireUser(locale)
  const t = await getTranslations({ locale, namespace: "onboarding.messages" })

  const values = {
    firstName: String(formData.get("firstName") ?? ""),
    middleNames: String(formData.get("middleNames") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
  }

  const parsed = hostPersonalSchema.safeParse(values)

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors

    return {
      success: false as const,
      error: {
        ...(fieldErrors.firstName && {
          firstName: fieldErrors.firstName.map((m) => t(m)),
        }),
        ...(fieldErrors.lastName && {
          lastName: fieldErrors.lastName.map((m) => t(m)),
        }),
        ...(fieldErrors.middleNames && {
          middleNames: fieldErrors.middleNames.map((m) => t(m)),
        }),
        ...(fieldErrors.birthDate && {
          birthDate: fieldErrors.birthDate.map((m) => t(m)),
        }),
      },
      values,
    }
  }

  try {
    await saveHostPersonalData(user.id, parsed.data)

  } catch (error) {
    console.error("Falha ao salvar os dados:", error)

    return {
      success: false as const,
      error: { form: [t("saveError")] },
      values,
    }
  }

  const href = await resolveDestination(user.id, locale)
  
  redirect({ href, locale })
}
