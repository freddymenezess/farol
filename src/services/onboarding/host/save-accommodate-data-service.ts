import { prisma } from "@/lib/prisma"
import { ROUTES } from "@/lib/utils"
import { nextStep } from "@/lib/onboarding-steps"
import { newDraftExpiry } from "@/services/onboarding/save-draft-service"

import type { HostAnswers } from "@/lib/schemas/onboarding/shared/answers-schema"
import type { AccommodateData } from "@/lib/schemas/onboarding/host/accommodate-data-schema"

export async function saveHostAccommodateData(
  userId: string,
  payload: AccommodateData
) {
  const city = await prisma.city.findUnique({
    where: { id: payload.cityId },
    select: { id: true },
  })

  if (!city) throw new Error("Cidade inválida")

  const draft = await prisma.onboardingDraft.findUniqueOrThrow({
    where: { userId },
    select: { role: true, answers: true },
  })

  const previous = draft.answers as HostAnswers

  await prisma.onboardingDraft.update({
    where: { userId },
    data: {
      answers: { ...previous, ...payload },
      step: nextStep(draft.role, ROUTES.onboarding.host.accommodate),
      expiresAt: newDraftExpiry(),
    },
  })
}
