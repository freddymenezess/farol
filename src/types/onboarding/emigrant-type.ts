// src/types/onboarding-type.ts
type PersonalField =
  "firstName" | "lastName" | "currentRegionId" | "birthDate" | "form" 

export type PersonalDataState =
  | {
      success: false
      error: Partial<Record<PersonalField, string[]>>
      values?: Record<Exclude<PersonalField, "form">, string>
    }
  | { success: true }
