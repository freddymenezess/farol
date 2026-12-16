import type { z } from "zod"

import { hostFieldsSchema } from "@/lib/schemas/onboarding/shared/answers-schema"

export const accommodateDataSchema = hostFieldsSchema

export type AccommodateFormInput = z.input<typeof hostFieldsSchema>
export type AccommodateData = z.output<typeof hostFieldsSchema>
export type AccommodateDataDefaults = Partial<AccommodateFormInput> & {
  countryCode?: string
  regionId?: string
}
