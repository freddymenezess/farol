import { z } from "zod"

import { EmigrantPurpose } from "@/generated/prisma/enums"

export const emigrantFieldsSchema = z.object({
  destinationCityId: z.uuid("destinationCityInvalid"),
  currentRegionId: z.uuid("currentRegionInvalid"),
  purpose: z.enum(EmigrantPurpose, "purposeInvalid"),
  expectedDate: z.iso.date("expectedDateInvalid"),
})

export const hostFieldsSchema = z.object({
  cityId: z.uuid("cityInvalid"),
})

export const emigrantAnswersSchema = emigrantFieldsSchema.partial()
export const hostAnswersSchema = hostFieldsSchema.partial()

export type EmigrantAnswers = z.infer<typeof emigrantAnswersSchema>
export type HostAnswers = z.infer<typeof hostAnswersSchema>
