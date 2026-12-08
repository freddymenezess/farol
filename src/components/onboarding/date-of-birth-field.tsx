"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const MIN_AGE = 18
const MAX_YEARS_BACK = 150

type Option = { value: string; label: string }

function getDaysInMonth(month: number | null, year: number | null) {
  if (!month) return 31
  return new Date(year ?? 2000, month, 0).getDate()
}

function parseDefault(value?: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "")
  if (!match) return { day: null, month: null, year: null }

  return {
    year: String(Number(match[1])),
    month: String(Number(match[2])),
    day: String(Number(match[3])),
  }
}

type DatePartSelectProps = {
  value: string | null
  onChange: (value: string | null) => void
  options: Option[]
  placeholder: string
  invalid: boolean
}

function DatePartSelect({
  value,
  onChange,
  options,
  placeholder,
  invalid,
}: DatePartSelectProps) {
  return (
    <Select items={options} value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full text-base md:text-sm" aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

type DateOfBirthFieldProps = {
  label: string
  placeholders: { day: string; month: string; year: string }
  defaultValue?: string
  error?: string
  onChange?: (value: string) => void
}

export function DateOfBirthField({
  label,
  placeholders,
  defaultValue,
  error,
  onChange,
}: DateOfBirthFieldProps) {
  const locale = useLocale()
  const initial = parseDefault(defaultValue)

  const [day, setDay] = useState<string | null>(initial.day)
  const [month, setMonth] = useState<string | null>(initial.month)
  const [year, setYear] = useState<string | null>(initial.year)

  const currentYear = new Date().getFullYear()
  const invalid = !!error

  const maxDay = getDaysInMonth(
    month ? Number(month) : null,
    year ? Number(year) : null
  )

  const dayOptions: Option[] = Array.from({ length: maxDay }, (_, i) => ({
    value: String(i + 1),
    label: String(i + 1),
  }))

  const monthOptions: Option[] = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: new Intl.DateTimeFormat(locale, { month: "long" })
      .format(new Date(2000, i, 1))
      .replace(/^./, (char) => char.toLocaleUpperCase(locale)),
  }))

  const yearOptions: Option[] = Array.from(
    { length: MAX_YEARS_BACK - MIN_AGE + 1 },
    (_, i) => {
      const value = String(currentYear - MIN_AGE - i)
      return { value, label: value }
    }
  )

  // Se o dia escolhido deixou de existir (ex: 31 -> fevereiro), limpa-o
  function clampDay(nextMonth: string | null, nextYear: string | null) {
    const max = getDaysInMonth(
      nextMonth ? Number(nextMonth) : null,
      nextYear ? Number(nextYear) : null
    )
    if (day && Number(day) > max) setDay(null)
  }

  function handleMonthChange(value: string | null) {
    setMonth(value)
    clampDay(value, year)
  }

  function handleYearChange(value: string | null) {
    setYear(value)
    clampDay(month, value)
  }

  const isoDate =
    day && month && year
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : ""

  useEffect(() => {
    onChange?.(isoDate)
  }, [isoDate, onChange])

  return (
    <Field data-invalid={invalid}>
      <FieldLabel>{label}</FieldLabel>

      <div className="grid grid-cols-3 gap-2">
        <DatePartSelect
          value={day}
          onChange={setDay}
          options={dayOptions}
          placeholder={placeholders.day}
          invalid={invalid}
        />
        <DatePartSelect
          value={month}
          onChange={handleMonthChange}
          options={monthOptions}
          placeholder={placeholders.month}
          invalid={invalid}
        />
        <DatePartSelect
          value={year}
          onChange={handleYearChange}
          options={yearOptions}
          placeholder={placeholders.year}
          invalid={invalid}
        />
      </div>

      <input type="hidden" name="birthDate" value={isoDate} />

      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
