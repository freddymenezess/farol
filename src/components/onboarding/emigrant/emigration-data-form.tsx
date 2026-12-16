"use client"

import { useActionState, useEffect, useState } from "react"
import { toast } from "sonner"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { DatePickerField } from "@/components/onboarding/date-picker-field"
import { Purpose } from "@/components/onboarding/emigrant/purpose"
import { cn, messages } from "@/lib/utils"
import { toIsoDate } from "@/lib/utils"
import { saveEmigrationDataAction } from "@/actions/onboarding/emigrant/save-emigration-data-action"
import { MAX_YEARS_AHEAD } from "@/lib/schemas/onboarding/shared/answers-schema"

import type { EmigrantPurpose } from "@/generated/prisma/enums"
import type { Locale } from "@/types/next-intl-type"
import type { EmigrationDataState } from "@/types/onboarding/emigrant-type"
import type { EmigrationDataDefaults } from "@/lib/schemas/onboarding/emigrant/emigration-data-schema"

type Option = { id: string; name: string }
type CountryOption = { code: string; name: string }

const initialState: EmigrationDataState = {
  success: false,
  error: {},
}

async function fetchOptions(url: string): Promise<Option[] | null> {
  try {
    const res = await fetch(url)
    const json = await res.json()

    return json.success ? json.data : null
  } catch {
    return null
  }
}

export function EmigrationDataForm({
  className,
  locale,
  draft,
  countries,
}: {
  className?: string
  locale: Locale
  draft: EmigrationDataDefaults
  countries: CountryOption[]
}) {
  const t = useTranslations("onboarding.emigrant.emigration")
  const [state, formAction, isPending] = useActionState<
    EmigrationDataState,
    FormData
  >(saveEmigrationDataAction.bind(null, locale), initialState)

  const [purpose, setPurpose] = useState<EmigrantPurpose | "">(
    draft.purpose ?? ""
  )
  const [countryCode, setCountryCode] = useState(
    draft.destinationCountryCode ?? ""
  )
  const [regionId, setRegionId] = useState(draft.destinationRegionId ?? "")
  const [regions, setRegions] = useState<Option[]>([])

  const [initialExpectedDate] = useState(() =>
    draft.expectedDate && draft.expectedDate >= toIsoDate(new Date())
      ? draft.expectedDate
      : ""
  )

  const canSubmit = Boolean(purpose && countryCode && regionId)
  const regionDisabled = !countryCode || regions.length === 0

  const currentYear = new Date().getFullYear()
  const errors = state.success ? {} : state.error
  const selectedRegion = regions.find((r) => r.id === regionId) ?? null
  const selectedCountry =
    countries.find((country) => country.code === countryCode) ?? null

  useEffect(() => {
    if (errors.form?.[0]) toast.error(errors.form[0])
  }, [errors.form])

  useEffect(() => {
    if (!countryCode) return
    let cancelled = false

    fetchOptions(`/api/geo/regions?countryCode=${countryCode}`).then((data) => {
      if (cancelled) return
      if (!data) return void toast.error(t("loadError"))
      setRegions(data)
      if (data.length === 1) setRegionId(data[0].id)
    })

    return () => {
      cancelled = true
    }
  }, [countryCode, t])

  function handleCountryChange(code: string | null) {
    if (!code || code === countryCode) return
    setCountryCode(code)
    setRegions([])
    setRegionId("")
  }

  return (
    <Card className={cn("w-full max-w-md shadow-none ring-0", className)}>
      <form
        className="group flex flex-col gap-(--card-spacing)"
        action={formAction}
      >
        <CardHeader>
          <CardTitle className="col-span-2 text-xl font-semibold">
            {t("title")}
          </CardTitle>
          <CardDescription className="col-span-2">
            {t("description")}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.purpose}>
              <FieldLabel>{t("purposeLabel")}</FieldLabel>
              <Purpose value={purpose} onChange={setPurpose} />
              <input type="hidden" name="purpose" value={purpose} />
              <FieldError errors={messages(errors.purpose)} />
            </Field>

            <Field data-invalid={!!errors.destinationRegionId}>
              <FieldLabel htmlFor="country">{t("destinationLabel")}</FieldLabel>

              <div className="grid grid-cols-2 gap-3">
                <Combobox
                  items={countries}
                  value={selectedCountry}
                  onValueChange={(country) =>
                    handleCountryChange(country?.code ?? "")
                  }
                  itemToStringLabel={(country) => country.name}
                  isItemEqualToValue={(a, b) => a.code === b.code}
                >
                  <ComboboxInput
                    id="country"
                    placeholder={t("countryPlaceholder")}
                    aria-label={t("countryPlaceholder")}
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{t("countryEmpty")}</ComboboxEmpty>
                    <ComboboxList>
                      {(country) => (
                        <ComboboxItem key={country.code} value={country}>
                          {country.name}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>

                <Combobox
                  items={regions}
                  value={selectedRegion}
                  onValueChange={(region) => setRegionId(region?.id ?? "")}
                  itemToStringLabel={(region) => region.name}
                  isItemEqualToValue={(a, b) => a.id === b.id}
                  disabled={regionDisabled}
                >
                  <ComboboxInput
                    placeholder={t("regionPlaceholder")}
                    aria-label={t("regionPlaceholder")}
                    aria-invalid={!!errors.destinationRegionId}
                    disabled={regionDisabled}
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{t("regionEmpty")}</ComboboxEmpty>
                    <ComboboxList>
                      {(region: Option) => (
                        <ComboboxItem key={region.id} value={region}>
                          {region.name}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              <input
                type="hidden"
                name="destinationRegionId"
                value={regionId}
              />
              <FieldError errors={messages(errors.destinationRegionId)} />
            </Field>

            <div>
              <DatePickerField
                name="expectedDate"
                label={t("expectedDateLabel")}
                placeholders={{
                  day: t("dayPlaceholder"),
                  month: t("monthPlaceholder"),
                  year: t("yearPlaceholder"),
                }}
                defaultValue={initialExpectedDate}
                yearRange={{
                  from: currentYear,
                  to: currentYear + MAX_YEARS_AHEAD,
                }}
              />
              <FieldError errors={messages(errors.expectedDate)} />
            </div>
          </FieldGroup>
        </CardContent>

        <CardFooter>
          <Button
            type="submit"
            className="w-full"
            isPending={isPending}
            disabled={isPending || !canSubmit}
            spinner
          >
            {t("submit")}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
