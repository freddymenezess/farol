import { z } from "zod"

import { toIsoDate } from "@/lib/utils"

const MIN_AGE = 18

function adultLimit() {
  const limit = new Date()
  limit.setUTCFullYear(limit.getUTCFullYear() - MIN_AGE)
  return limit
}

export function isAdult(birthDate: Date) {
  return birthDate <= adultLimit()
}

export const birthDateSchema = z.iso
  .date("invalidBirthDate")
  .refine((value) => value <= toIsoDate(adultLimit()), "mustBeAdult")

export const namesSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "firstNameRequired")
    .max(60, "firstNameTooLong"),

  lastName: z
    .string()
    .trim()
    .min(1, "lastNameRequired")
    .max(60, "lastNameTooLong"),
})