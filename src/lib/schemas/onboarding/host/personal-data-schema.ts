import { z } from "zod"

import {
  birthDateSchema,
  namesSchema,
} from "@/lib/schemas/onboarding/shared/personal-schema"

export const hostPersonalSchema = namesSchema.extend({
  middleNames: z
    .string()
    .trim()
    .min(1, "middleNamesRequired")
    .max(120, "middleNamesTooLong"),
  birthDate: birthDateSchema,
})

export type HostPersonalFormInput = z.input<typeof hostPersonalSchema>
export type HostPersonalData = z.output<typeof hostPersonalSchema>
export type HostPersonalDefaults = Partial<HostPersonalFormInput>
