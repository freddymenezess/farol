import { z } from "zod"

import { emigrantFieldsSchema } from "@/lib/schemas/onboarding/answers-schema"

const MIN_AGE = 18

type DateParts = { year: number; month: number; day: number }

// Devolve null se o formato estiver errado ou a data não existir (ex: 2000-02-31)
function parseIsoDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const date = new Date(Date.UTC(year, month - 1, day))
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day

  return isRealDate ? { year, month, day } : null
}

function isAdult({ year, month, day }: DateParts) {
  const now = new Date()
  const adultLimit = Date.UTC(
    now.getUTCFullYear() - MIN_AGE,
    now.getUTCMonth(),
    now.getUTCDate()
  )

  return Date.UTC(year, month - 1, day) <= adultLimit
}

export const birthDateSchema = z
  .string()
  .refine((value) => parseIsoDate(value) !== null, "invalidBirthDate")
  .refine((value) => {
    const parts = parseIsoDate(value)
    return parts ? isAdult(parts) : true
  }, "mustBeAdult")
  .transform((value) => new Date(`${value}T00:00:00.000Z`))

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

export const emigrantPersonalSchema = namesSchema
  .extend(emigrantFieldsSchema.pick({ currentRegionId: true }).shape)
  .extend({ birthDate: birthDateSchema })

export type EmigrantPersonalFormInput = z.input<typeof emigrantPersonalSchema>
export type EmigrantPersonalData = z.output<typeof emigrantPersonalSchema>
export type EmigrantPersonalDefaults = Partial<EmigrantPersonalFormInput> & {
  currentCountryCode?: string
}
