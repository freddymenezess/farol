import { EmigrationDataForm } from "@/components/onboarding/emigrant/emigration-data-form"
import { requireOnboardingStep } from "@/helpers/onboarding-helper"
import { ROUTES } from "@/lib/utils"
import { emigrantAnswersSchema } from "@/lib/schemas/onboarding/shared/answers-schema"
import {
  getCountries,
  getRegionWithCountry,
} from "@/services/geo/get-geo-service"

import type { EmigrationDataDefaults } from "@/lib/schemas/onboarding/emigrant/emigration-data-schema"
import type { Locale } from "@/types/next-intl-type"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { draft } = await requireOnboardingStep(
    ROUTES.onboarding.emigrant.emigration
  )
  const { locale } = await params

  const answers = emigrantAnswersSchema.safeParse(draft?.answers).data ?? {}

  const [countries, destinationRegion] = await Promise.all([
    getCountries(),
    answers.destinationRegionId
      ? getRegionWithCountry(answers.destinationRegionId)
      : Promise.resolve(null),
  ])

  const displayNames = new Intl.DisplayNames([locale], { type: "region" })
  const countryOptions = countries.map((c) => ({
    code: c.isoCode,
    name: displayNames.of(c.isoCode) ?? c.name,
  }))

  const defaultValues: EmigrationDataDefaults = {
    purpose: answers.purpose,
    expectedDate: answers.expectedDate,
    destinationRegionId: destinationRegion?.id,
    destinationCountryCode: destinationRegion?.countryCode,
  }

  return (
    <EmigrationDataForm
      draft={defaultValues}
      countries={countryOptions}
      locale={locale}
    />
  )
}
