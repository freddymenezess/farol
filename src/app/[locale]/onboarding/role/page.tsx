import { Logo } from "@/components/ui/logo"
import { ChoosePaperForm } from "@/components/onboarding/choose-role-form"
import { OnboardingCarousel } from "@/components/onboarding/carousel"
import { requireOnboardingStep } from "@/helpers/onboarding-helper"

import { ROUTES } from "@/lib/onboarding-steps"

import type { Locale } from "@/types/next-intl-type"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { draft } = await requireOnboardingStep(ROUTES.role)

  const { locale } = await params

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="flex min-h-svh flex-col items-center bg-card">
        <Logo />
        <ChoosePaperForm className="flex-1" locale={locale} role={draft?.role ? draft.role : "EMIGRANT"} />
      </div>

      <div className="hidden lg:block">
        <OnboardingCarousel />
      </div>
    </main>
  )
}
