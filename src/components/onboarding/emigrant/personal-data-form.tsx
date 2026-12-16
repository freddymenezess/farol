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
import { Input } from "@/components/ui/input"
import { DatePickerField } from "@/components/onboarding/date-picker-field"
import { cn, messages } from "@/lib/utils"
import { savePersonalDataAction } from "@/actions/onboarding/emigrant/save-personal-data-action"

import type { Locale } from "@/types/next-intl-type"
import type { PersonalDataState } from "@/types/onboarding/emigrant-type"
import type { EmigrantPersonalDefaults } from "@/lib/schemas/onboarding/emigrant/personal-data-schema"

type Option = { id: string; name: string }
type CountryOption = { code: string; name: string }

const initialState: PersonalDataState = {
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

export function PersonalDataForm({
  className,
  locale,
  draft,
  countries,
}: {
  className?: string
  locale: Locale
  draft: EmigrantPersonalDefaults
  countries: CountryOption[]
}) {
  const t = useTranslations("onboarding.emigrant.personal")
  const [state, formAction, isPending] = useActionState<
    PersonalDataState,
    FormData
  >(savePersonalDataAction.bind(null, locale), initialState)

  const [countryCode, setCountryCode] = useState(draft.currentCountryCode ?? "")
  const [regionId, setRegionId] = useState(draft.currentRegionId ?? "")
  const [regions, setRegions] = useState<Option[]>([])

  const [firstName, setFirstName] = useState(draft.firstName ?? "")
  const [lastName, setLastName] = useState(draft.lastName ?? "")
  const [birthDate, setBirthDate] = useState(draft.birthDate ?? "")

  const canSubmit = Boolean(
    firstName.trim() && lastName.trim() && countryCode && regionId && birthDate
  )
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
            <Field data-invalid={!!errors.firstName || !!errors.lastName}>
              <FieldLabel htmlFor="firstName">{t("nameLabel")}</FieldLabel>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="firstName"
                  name="firstName"
                  required
                  aria-invalid={!!errors.firstName}
                  aria-label={t("firstNamePlaceholder")}
                  placeholder={t("firstNamePlaceholder")}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  id="lastName"
                  name="lastName"
                  required
                  aria-invalid={!!errors.lastName}
                  aria-label={t("lastNamePlaceholder")}
                  placeholder={t("lastNamePlaceholder")}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
              <FieldError errors={messages(errors.firstName)} />
              <FieldError errors={messages(errors.lastName)} />
            </Field>

            <DatePickerField
              name="birthDate"
              label={t("birthDateLabel")}
              placeholders={{
                day: t("dayPlaceholder"),
                month: t("monthPlaceholder"),
                year: t("yearPlaceholder"),
              }}
              defaultValue={draft.birthDate}
              yearRange={{ from: currentYear - 18, to: currentYear - 150 }}
              onChange={setBirthDate}
            />

            <Field data-invalid={!!errors.currentRegionId}>
              <FieldLabel htmlFor="country">{t("locationLabel")}</FieldLabel>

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
                    aria-invalid={!!errors.currentRegionId}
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

              <input type="hidden" name="currentRegionId" value={regionId} />
              <FieldError errors={messages(errors.currentRegionId)} />
            </Field>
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
