import { z } from "zod"

import { emigrantFieldsSchema } from "@/lib/schemas/onboarding/shared/answers-schema"

export const emigrationDataSchema = emigrantFieldsSchema.omit({
  currentRegionId: true,
})

export type EmigrationData = z.infer<typeof emigrationDataSchema>
export type EmigrationDataDefaults = Partial<EmigrationData> & {
  destinationCountryCode?: string
}
