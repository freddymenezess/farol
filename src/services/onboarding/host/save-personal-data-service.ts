import { prisma } from "@/lib/prisma"
import { ROUTES } from "@/lib/utils"
import { nextStep } from "@/lib/onboarding-steps"
import { newDraftExpiry } from "@/services/onboarding/save-draft-service"

import type { HostPersonalData } from "@/lib/schemas/onboarding/host/personal-data-schema"

export async function saveHostPersonalData(
  userId: string,
  payload: HostPersonalData
) {
  const { birthDate, ...names } = payload

  await prisma.$transaction(async (tx) => {
    const draft = await tx.onboardingDraft.findUniqueOrThrow({
      where: { userId },
      select: { role: true, answers: true },
    })

    await tx.user.update({
      where: { id: userId },
      data: {
        ...names,
        birthDate: new Date(birthDate),
      },
    })

    await tx.onboardingDraft.update({
      where: { userId },
      data: {
        step: nextStep(draft.role, ROUTES.onboarding.host.personal),
        expiresAt: newDraftExpiry(),
      },
    })
  })
}
