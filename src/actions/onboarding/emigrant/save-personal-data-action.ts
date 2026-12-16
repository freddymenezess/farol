"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { redirect } from "@/i18n/navigation"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/supabase/user"
import { emigrantPersonalSchema } from "@/lib/schemas/onboarding/emigrant/personal-data-schema"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { saveEmigrantPersonalData } from "@/services/onboarding/emigrant/save-personal-data-service"

import type { PersonalDataState } from "@/types/onboarding/emigrant-type"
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
    lastName: String(formData.get("lastName") ?? ""),
    currentRegionId: String(formData.get("currentRegionId") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
  }

  const parsed = emigrantPersonalSchema.safeParse(values)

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
        ...(fieldErrors.currentRegionId && {
          currentRegionId: fieldErrors.currentRegionId.map((m) => t(m)),
        }),
        ...(fieldErrors.birthDate && {
          birthDate: fieldErrors.birthDate.map((m) => t(m)),
        }),
      },
      values,
    }
  }

  try {
    const region = await prisma.region.findUnique({
      where: { id: parsed.data.currentRegionId },
      select: { id: true },
    })

    if (!region) {
      return {
        success: false as const,
        error: { currentRegionId: [t("currentRegionInvalid")] },
        values,
      }
    }

    await saveEmigrantPersonalData(user.id, parsed.data)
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
