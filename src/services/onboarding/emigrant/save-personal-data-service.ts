import { prisma } from "@/lib/prisma"
import { ROUTES } from "@/lib/utils"
import { nextStep } from "@/lib/onboarding-steps"
import { newDraftExpiry } from "@/services/onboarding/save-draft-service"

import type { EmigrantAnswers } from "@/lib/schemas/onboarding/shared/answers-schema"
import type { EmigrantPersonalData } from "@/lib/schemas/onboarding/emigrant/personal-data-schema"

export async function saveEmigrantPersonalData(
  userId: string,
  payload: EmigrantPersonalData
) {
  const { currentRegionId, birthDate, ...names } = payload

  await prisma.$transaction(async (tx) => {
    const draft = await tx.onboardingDraft.findUniqueOrThrow({
      where: { userId },
      select: { role: true, answers: true },
    })
    const previous = draft.answers as EmigrantAnswers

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
        answers: { ...previous, currentRegionId },
        step: nextStep(draft.role, ROUTES.onboarding.emigrant.personal),
        expiresAt: newDraftExpiry(),
      },
    })
  })
}
