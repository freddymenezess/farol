import { cache } from "react"
import { redirect as redirectRaw } from "next/navigation"

import { redirect } from "@/i18n/navigation"
import { prisma } from "@/lib/prisma"
import { ROUTES, type Route } from "@/lib/utils"
import { pathToStep, stepToPath } from "@/lib/onboarding-steps"

import { Role } from "@/generated/prisma/enums"

import type { Prisma } from "@/generated/prisma/client"
import type { OnboardingPath } from "@/lib/onboarding-steps"
import type { Locale } from "@/types/next-intl-type"

const onboardingUserQuery = {
  include: {
    emigrantProfile: true,
    hostProfile: true,
    draft: true,
  },
} satisfies Prisma.UserDefaultArgs

type OnboardingUser = Prisma.UserGetPayload<typeof onboardingUserQuery>

type ReadyState = {
  kind: "ready"
  path: Route
}

type OnboardingState = {
  kind: "onboarding"
  draft: OnboardingUser["draft"]
  names: {
    firstName: string | null
    middleNames: string | null
    lastName: string | null
  }
  birthDate: Date | null
}

type OnboardingStateResult = ReadyState | OnboardingState

export const getOnboardingState = cache(
  async (userId: string): Promise<OnboardingStateResult> => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      ...onboardingUserQuery,
    })
    if (!user) {
      console.error(`Linha em users em falta para ${userId}`)

      redirectRaw("/api/auth/logout?reason=missing-user")
    }

    if (user.role === Role.ADMIN) return { kind: "ready", path: ROUTES.admin.root }
    if (user.role === Role.SUPER_ADMIN)
      return { kind: "ready", path: ROUTES.admin.super }
    if (user.emigrantProfile) return { kind: "ready", path: ROUTES.emigrant }
    if (user.hostProfile) return { kind: "ready", path: ROUTES.host }

    const draft =
      user.draft && user.draft.expiresAt > new Date() ? user.draft : null

    return {
      kind: "onboarding",
      draft,
      names: {
        firstName: user.firstName,
        middleNames: user.middleNames,
        lastName: user.lastName,
      },
      birthDate: user.birthDate,
    }
  }
)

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
    if (pathname === ROUTES.onboarding.role) return { draft: null, names, birthDate }
    redirect({ href: ROUTES.onboarding.role, locale })
  }

  const requested = pathToStep(draft.role, pathname)
  if (requested === null || requested > draft.step) {
    redirect({ href: stepToPath(draft.role, draft.step), locale })
  }
  return { draft, names, birthDate }
}
