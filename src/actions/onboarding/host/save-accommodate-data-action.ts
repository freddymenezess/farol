"use server"

import { z } from "zod"
import { getTranslations } from "next-intl/server"

import { redirect } from "@/i18n/navigation"
import { requireUser } from "@/lib/supabase/user"
import { accommodateDataSchema } from "@/lib/schemas/onboarding/host/accommodate-data-schema"
import { resolveDestination } from "@/services/auth/resolve-destination-service"
import { saveHostAccommodateData } from "@/services/onboarding/host/save-accommodate-data-service"

import type { AccommodateDataState } from "@/types/onboarding/host-type"
import type { Locale } from "@/types/next-intl-type"

export async function saveAccommodateDataAction(
  locale: Locale,
  _prevState: AccommodateDataState,
  formData: FormData
): Promise<AccommodateDataState> {
  const user = await requireUser(locale)
  const t = await getTranslations({ locale, namespace: "onboarding.messages" })

  const values = {
    cityId: String(formData.get("cityId") ?? ""),
    addressLine: String(formData.get("addressLine") ?? ""),
    postalCode: String(formData.get("postalCode") ?? ""),
    spaceType: String(formData.get("spaceType") ?? ""),
    vacancies: String(formData.get("vacancies") ?? ""),
    description: String(formData.get("description") ?? ""),
  }

  const parsed = accommodateDataSchema.safeParse(values)

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors

    return {
      success: false as const,
      error: {
        ...(fieldErrors.cityId && {
          cityId: fieldErrors.cityId.map((m) => t(m)),
        }),
        ...(fieldErrors.addressLine && {
          addressLine: fieldErrors.addressLine.map((m) => t(m)),
        }),
        ...(fieldErrors.postalCode && {
          postalCode: fieldErrors.postalCode.map((m) => t(m)),
        }),
        ...(fieldErrors.spaceType && {
          spaceType: fieldErrors.spaceType.map((m) => t(m)),
        }),
        ...(fieldErrors.vacancies && {
          vacancies: fieldErrors.vacancies.map((m) => t(m)),
        }),
        ...(fieldErrors.description && {
          description: fieldErrors.description.map((m) => t(m)),
        }),
      },
      values,
    }
  }

  try {
    await saveHostAccommodateData(user.id, parsed.data)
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
