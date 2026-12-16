import { OnboardingHeader } from "@/components/onboarding/onboarding-header"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <section className="flex min-h-svh flex-col items-center bg-card">
      <OnboardingHeader />
      <div className="flex w-full flex-1 items-center justify-center">
        {children}
      </div>
    </section>
  )
}
