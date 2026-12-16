import { z } from "zod"

import { emigrantFieldsSchema } from "@/lib/schemas/onboarding/shared/answers-schema"
import {
  birthDateSchema,
  namesSchema,
} from "@/lib/schemas/onboarding/shared/personal-schema"

export const emigrantPersonalSchema = namesSchema
  .extend(emigrantFieldsSchema.pick({ currentRegionId: true }).shape)
  .extend({ birthDate: birthDateSchema })

export type EmigrantPersonalFormInput = z.input<typeof emigrantPersonalSchema>
export type EmigrantPersonalData = z.output<typeof emigrantPersonalSchema>
export type EmigrantPersonalDefaults = Partial<EmigrantPersonalFormInput> & {
  currentCountryCode?: string
}