import { PersonalDataForm } from "@/components/onboarding/host/personal-data-form"
import { requireOnboardingStep } from "@/helpers/onboarding-helper"
import { ROUTES } from "@/lib/utils"

import type { HostPersonalDefaults } from "@/lib/schemas/onboarding/host/personal-data-schema"
import type { Locale } from "@/types/next-intl-type"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { names, birthDate } = await requireOnboardingStep(
    ROUTES.onboarding.host.personal
  )
  const { locale } = await params

  const defaultValues: HostPersonalDefaults = {
    firstName: names.firstName ?? "",
    middleNames: names.middleNames ?? "",
    lastName: names.lastName ?? "",
    birthDate: birthDate?.toISOString().slice(0, 10),
  }

  return (
    <PersonalDataForm
      draft={defaultValues}
      locale={locale}
    />
  )
}
