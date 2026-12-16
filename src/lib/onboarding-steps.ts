import type { OnboardingRole } from "@/generated/prisma/enums"
import { ROUTES } from "@/lib/utils"

const { onboarding } = ROUTES

const COMMON_STEPS = [onboarding.role] as const

const STEPS_BY_ROLE = {
  EMIGRANT: [
    ...COMMON_STEPS,
    onboarding.emigrant.personal,
    onboarding.emigrant.emigration,
  ],
  HOST: [
    ...COMMON_STEPS,
    onboarding.host.personal,
    onboarding.host.accommodate,
    onboarding.host.identity,
    onboarding.host.residence,
  ],
} as const satisfies Record<OnboardingRole, readonly string[]>

export type OnboardingPath = (typeof STEPS_BY_ROLE)[OnboardingRole][number]

function getStepList(role: OnboardingRole | null): readonly OnboardingPath[] {
  return role ? STEPS_BY_ROLE[role] : COMMON_STEPS
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function stepToPath(role: OnboardingRole | null, step: number) {
  const steps = getStepList(role)
  return steps[clamp(step, 1, steps.length) - 1]
}

export function pathToStep(
  role: OnboardingRole | null,
  pathname: OnboardingPath
) {
  const index = getStepList(role).indexOf(pathname)
  return index === -1 ? null : index + 1
}

export function nextStep(
  role: OnboardingRole | null,
  pathname: OnboardingPath
) {
  const current = pathToStep(role, pathname)
  if (current === null) {
    throw new Error(`Página ${pathname} não existe nos passos de ${role}`)
  }
  return Math.min(current + 1, getStepList(role).length)
}

const ALL_STEPS: ReadonlySet<string> = new Set([
  ...STEPS_BY_ROLE.EMIGRANT,
  ...STEPS_BY_ROLE.HOST,
])

export function isOnboardingPath(pathname: string): pathname is OnboardingPath {
  return ALL_STEPS.has(pathname)
}

export function roleFromPath(pathname: string): OnboardingRole | null {
  if ((COMMON_STEPS as readonly string[]).includes(pathname)) return null

  for (const role of Object.keys(STEPS_BY_ROLE) as OnboardingRole[]) {
    if ((STEPS_BY_ROLE[role] as readonly string[]).includes(pathname)) {
      return role
    }
  }
  return null
}

export function previousPath(
  role: OnboardingRole | null,
  pathname: OnboardingPath
) {
  const current = pathToStep(role, pathname)
  if (current === null || current === 1) return null
  return stepToPath(role, current - 1)
}
