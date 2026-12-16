import { z } from "zod"

import { toIsoDate } from "@/lib/utils"
import { EmigrantPurpose } from "@/generated/prisma/enums"
import { SpaceType } from "@/generated/prisma/enums"

export const MAX_YEARS_AHEAD = 5

function maxExpectedDate() {
  const limit = new Date()
  limit.setUTCFullYear(limit.getUTCFullYear() + MAX_YEARS_AHEAD)
  return toIsoDate(limit)
}

export const expectedDateSchema = z.iso
  .date("expectedDateInvalid")
  .refine((value) => value >= toIsoDate(new Date()), "expectedDateInPast")
  .refine((value) => value <= maxExpectedDate(), "expectedDateTooFar")

export const emigrantFieldsSchema = z.object({
  destinationRegionId: z.uuid("destinationRegionInvalid"),
  currentRegionId: z.uuid("currentRegionInvalid"),
  purpose: z.enum(EmigrantPurpose, "purposeInvalid"),
  expectedDate: expectedDateSchema.optional(),
})

export const hostFieldsSchema = z.object({
  cityId: z.uuid("cityInvalid"),
  spaceType: z.enum(SpaceType, "invalidSpaceType"),
  vacancies: z.coerce
    .number("vacanciesInvalid")
    .int("vacanciesInvalid")
    .min(1, "vacanciesTooLow")
    .max(10, "vacanciesTooHigh"),
  description: z
    .string()
    .trim()
    .max(500, "descriptionTooLong")
    .transform((value) => value || null)
    .nullable(),
  addressLine: z
    .string()
    .trim()
    .min(5, "addressTooShort")
    .max(200, "addressTooLong"),
  postalCode: z
    .string()
    .trim()
    .max(20, "postalCodeTooLong")
    .transform((value) => value || null)
    .nullish(),
})

export const emigrantAnswersSchema = emigrantFieldsSchema
  .extend({ expectedDate: z.iso.date().optional() })
  .partial()

export const hostAnswersSchema = hostFieldsSchema.partial()

export type EmigrantAnswers = z.infer<typeof emigrantAnswersSchema>
export type HostAnswers = z.infer<typeof hostAnswersSchema>
