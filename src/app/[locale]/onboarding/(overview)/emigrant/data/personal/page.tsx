import { PersonalDataForm } from "@/components/onboarding/emigrant/personal-data-form"
import { requireOnboardingStep } from "@/helpers/onboarding-helper"
import { ROUTES } from "@/lib/utils"
import { emigrantAnswersSchema } from "@/lib/schemas/onboarding/shared/answers-schema"
import {
  getCountries,
  getRegionWithCountry,
} from "@/services/geo/get-geo-service"

import type { EmigrantPersonalDefaults } from "@/lib/schemas/onboarding/emigrant/personal-data-schema"
import type { Locale } from "@/types/next-intl-type"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { draft, names, birthDate } = await requireOnboardingStep(
    ROUTES.onboarding.emigrant.personal
  )
  const { locale } = await params

  const answers = emigrantAnswersSchema.safeParse(draft?.answers).data ?? {}

  const [countries, currentRegion] = await Promise.all([
    getCountries(),
    answers.currentRegionId
      ? getRegionWithCountry(answers.currentRegionId)
      : Promise.resolve(null),
  ])

  const displayNames = new Intl.DisplayNames([locale], { type: "region" })
  const countryOptions = countries.map((c) => ({
    code: c.isoCode,
    name: displayNames.of(c.isoCode) ?? c.name,
  }))

  const defaultValues: EmigrantPersonalDefaults = {
    firstName: names.firstName ?? "",
    lastName: names.lastName ?? "",
    birthDate: birthDate?.toISOString().slice(0, 10),
    currentRegionId: currentRegion?.id,
    currentCountryCode: currentRegion?.countryCode,
  }

  return (
    <PersonalDataForm
      draft={defaultValues}
      countries={countryOptions}
      locale={locale}
    />
  )
}
