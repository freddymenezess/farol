"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { redirect } from "@/i18n/navigation"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/supabase/user"
import { emigrationDataSchema } from "@/lib/schemas/onboarding/emigrant/emigration-data-schema"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { saveEmigrationData } from "@/services/onboarding/emigrant/save-emigration-data-service"
import { finalizeEmigrantOnboarding } from "@/services/onboarding/emigrant/finalize-onboarding-service"

import type { EmigrationDataState } from "@/types/onboarding/emigrant-type"
import type { Locale } from "@/types/next-intl-type"

export async function saveEmigrationDataAction(
  locale: Locale,
  _prevState: EmigrationDataState,
  formData: FormData
): Promise<EmigrationDataState> {
  const user = await requireUser(locale)
  const t = await getTranslations({ locale, namespace: "onboarding.messages" })

  const values = {
    expectedDate: String(formData.get("expectedDate") ?? ""),
    destinationRegionId: String(formData.get("destinationRegionId") ?? ""),
    purpose: String(formData.get("purpose") ?? ""),
  }

  const parsed = emigrationDataSchema.safeParse(values)

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors

    return {
      success: false as const,
      error: {
        ...(fieldErrors.expectedDate && {
          firstName: fieldErrors.expectedDate.map((m) => t(m)),
        }),
        ...(fieldErrors.destinationRegionId && {
          destinationRegionId: fieldErrors.destinationRegionId.map((m) => t(m)),
        }),
        ...(fieldErrors.purpose && {
          purpose: fieldErrors.purpose.map((m) => t(m)),
        }),
      },
      values,
    }
  }

  try {
    const region = await prisma.region.findUnique({
      where: { id: parsed.data.destinationRegionId },
      select: { id: true },
    })

    if (!region) {
      return {
        success: false as const,
        error: { destinationRegionId: [t("destinationRegionInvalid")] },
        values,
      }
    }

    await saveEmigrationData(user.id, parsed.data)

    const result = await finalizeEmigrantOnboarding(user.id)

    if (!result.success) {
      console.error("Erro ao finalizar o onboarding: ", result.error)
      
      return {
        success: false as const,
        error: { form: [t("finalizeError")] },
        values,
      }
    }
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
