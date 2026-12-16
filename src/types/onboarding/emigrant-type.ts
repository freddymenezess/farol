// src/types/onboarding/emigrant-type.ts
import type { FormState } from "@/types/onboarding/form-state-type"

export type PersonalDataState = FormState<
  "firstName" | "lastName" | "birthDate" | "currentRegionId"
>

export type EmigrationDataState = FormState<
  "destinationRegionId" | "purpose" | "expectedDate"
>
