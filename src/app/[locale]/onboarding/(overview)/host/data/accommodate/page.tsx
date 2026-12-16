import { AccommodateDataForm } from "@/components/onboarding/host/accommodate-data-form"
import { requireOnboardingStep } from "@/helpers/onboarding-helper"
import { ROUTES } from "@/lib/utils"
import { hostAnswersSchema } from "@/lib/schemas/onboarding/shared/answers-schema"
import { getCountries, getCityWithRegion } from "@/services/geo/get-geo-service"

import type { AccommodateDataDefaults } from "@/lib/schemas/onboarding/host/accommodate-data-schema"
import type { Locale } from "@/types/next-intl-type"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { draft } = await requireOnboardingStep(
    ROUTES.onboarding.host.accommodate
  )
  const { locale } = await params

  const answers = hostAnswersSchema.safeParse(draft?.answers).data ?? {}

  const [countries, city] = await Promise.all([
    getCountries(),
    answers.cityId ? getCityWithRegion(answers.cityId) : Promise.resolve(null),
  ])

  const displayNames = new Intl.DisplayNames([locale], { type: "region" })
  const countryOptions = countries.map((c) => ({
    code: c.isoCode,
    name: displayNames.of(c.isoCode) ?? c.name,
  }))

  const defaultValues: AccommodateDataDefaults = {
    spaceType: answers.spaceType,
    addressLine: answers.addressLine,
    vacancies: answers.vacancies,
    description: answers.description,
    postalCode: answers.postalCode ?? undefined,
    cityId: city?.id,
    regionId: city?.region.id,
    countryCode: city?.region.countryCode,
  }

  return (
    <AccommodateDataForm
      draft={defaultValues}
      countries={countryOptions}
      locale={locale}
    />
  )
}
