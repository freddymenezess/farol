import type { HostAccommodateFormInput } from "@/lib/schemas/onboarding/host/accommodate-data-schema"
import type { HostPersonalFormInput } from "@/lib/schemas/onboarding/host/personal-data-schema"
import type { FormState } from "@/types/onboarding/form-state-type"

export type PersonalDataState = FormState<keyof HostPersonalFormInput>
export type AccommodateDataState = FormState<keyof HostAccommodateFormInput>
