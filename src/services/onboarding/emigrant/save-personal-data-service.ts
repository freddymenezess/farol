import { prisma } from "@/lib/prisma"
import { emigrantAnswersSchema } from "@/lib/schemas/onboarding/answers-schema"
import { ROUTES, nextStep } from "@/lib/onboarding-steps"
import { newDraftExpiry } from "@/services/onboarding/save-draft-service"

import type { EmigrantPersonalData } from "@/lib/schemas/onboarding/emigrant/personal-data-schema"

export async function saveEmigrantPersonalData(
  userId: string,
  input: EmigrantPersonalData
) {
  const { currentRegionId, birthDate, ...names } = input

  await prisma.$transaction(async (tx) => {
    const draft = await tx.onboardingDraft.findUniqueOrThrow({
      where: { userId },
    })
    const previous = emigrantAnswersSchema.safeParse(draft.answers).data ?? {}

    await tx.user.update({
      where: { id: userId },
      data: {
        ...names,
        birthDate
      },
    })

    await tx.onboardingDraft.update({
      where: { userId },
      data: {
        answers: { ...previous, currentRegionId },
        step: nextStep(draft.role, ROUTES.emigrantPersonal),
        expiresAt: newDraftExpiry(),
      },
    })
  })
}
