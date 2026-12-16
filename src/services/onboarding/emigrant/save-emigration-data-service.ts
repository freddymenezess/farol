import { prisma } from "@/lib/prisma"
import { ROUTES } from "@/lib/utils"
import { nextStep } from "@/lib/onboarding-steps"
import { newDraftExpiry } from "@/services/onboarding/save-draft-service"

import type { EmigrantAnswers } from "@/lib/schemas/onboarding/shared/answers-schema"
import type { EmigrationData } from "@/lib/schemas/onboarding/emigrant/emigration-data-schema"

export async function saveEmigrationData(
  userId: string,
  payload: EmigrationData
) {
  const draft = await prisma.onboardingDraft.findUniqueOrThrow({
    where: { userId },
    select: { role: true, answers: true },
  })

  const previous = draft.answers as EmigrantAnswers

  await prisma.onboardingDraft.update({
    where: { userId },
    data: {
      answers: { ...previous, ...payload },
      step: nextStep(draft.role, ROUTES.onboarding.emigrant.emigration),
      expiresAt: newDraftExpiry(),
    },
  })
}