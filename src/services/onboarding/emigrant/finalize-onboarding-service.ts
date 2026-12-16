import { prisma } from "@/lib/prisma"
import { OnboardingRole } from "@/generated/prisma/enums"
import { emigrantFieldsSchema } from "@/lib/schemas/onboarding/shared/answers-schema"

export async function finalizeEmigrantOnboarding(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      birthDate: true,
      emigrantProfile: { select: { userId: true } },
      draft: { select: { role: true, answers: true } },
    },
  })

  if (user.emigrantProfile) return { success: true as const }

  if (user.draft?.role !== OnboardingRole.EMIGRANT || !user.birthDate) {
    return { success: false as const, error: "Onboarding incompleto." }
  }

  const parsed = emigrantFieldsSchema.safeParse(user.draft.answers)
  
  if (!parsed.success) {
    return { success: false as const, error: "Dados em falta." }
  }

  const { expectedDate, ...rest } = parsed.data

  await prisma.$transaction([
    prisma.emigrantProfile.create({
      data: {
        userId,
        ...rest,
        expectedDate: expectedDate ? new Date(expectedDate) : null,
      },
    }),
    prisma.onboardingDraft.delete({ where: { userId } }),
  ])

  return { success: true as const }
}
