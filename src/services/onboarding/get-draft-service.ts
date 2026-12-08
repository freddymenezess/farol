import { cache } from "react"
import { redirect as redirectRaw } from "next/navigation"

import { redirect } from "@/i18n/navigation"
import { prisma } from "@/lib/prisma"
import { ROUTES, pathToStep, stepToPath } from "@/lib/onboarding-steps"

import { Role } from "@/generated/prisma/enums"

import type { OnboardingPath } from "@/lib/onboarding-steps"
import type { Locale } from "@/types/next-intl-type"

export const getOnboardingState = cache(async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { emigrantProfile: true, hostProfile: true, draft: true },
  })
  if (!user) {
    console.error(`Linha em users em falta para ${userId}`)

    redirectRaw("/api/auth/logout?reason=missing-user")
  }

  if (user.role === Role.ADMIN)
    return { kind: "ready" as const, path: "/admin" }
  if (user.role === Role.SUPER_ADMIN)
    return { kind: "ready" as const, path: "/admin/super" }
  if (user.emigrantProfile) return { kind: "ready" as const, path: "/emigrant" }
  if (user.hostProfile) return { kind: "ready" as const, path: "/host" }

  const draft =
    user.draft && user.draft.expiresAt > new Date() ? user.draft : null

  return {
    kind: "onboarding" as const,
    draft,
    names: {
      firstName: user.firstName,
      middleNames: user.middleNames,
      lastName: user.lastName,
    },
    birthDate: user.birthDate,
  }
})

export async function guardOnboardingDraft({
  userId,
  locale = "pt",
  pathname,
}: {
  userId: string
  locale?: Locale
  pathname: OnboardingPath
}) {
  const state = await getOnboardingState(userId)
  if (state.kind === "ready") redirect({ href: state.path, locale })

    const { draft, names, birthDate } = state
    if (!draft) {
      if (pathname === ROUTES.role) return { draft: null, names, birthDate }
      redirect({ href: ROUTES.role, locale })
    }

    const requested = pathToStep(draft.role, pathname)
    if (requested === null || requested > draft.step) {
      redirect({ href: stepToPath(draft.role, draft.step), locale })
    }
    return { draft, names, birthDate }
}
