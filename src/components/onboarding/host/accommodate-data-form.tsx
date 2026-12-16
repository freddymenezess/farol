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
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  BedSingle01Icon,
  Home01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn, messages } from "@/lib/utils"
import { saveAccommodateDataAction } from "@/actions/onboarding/host/save-accommodate-data-action"

import type { Locale } from "@/types/next-intl-type"
import type { AccommodateDataState } from "@/types/onboarding/host-type"
import type { AccommodateDataDefaults } from "@/lib/schemas/onboarding/host/accommodate-data-schema"

type Option = { id: string; name: string }
type CountryOption = { code: string; name: string }

const SPACE_TYPES = [
  { value: "PRIVATE_ROOM", key: "privateRoom", icon: BedSingle01Icon },
  { value: "SHARED_ROOM", key: "sharedRoom", icon: UserGroupIcon },
  { value: "WHOLE_PLACE", key: "wholePlace", icon: Home01Icon },
] as const

const MAX_VACANCIES = 10
const VACANCY_OPTIONS = Array.from({ length: MAX_VACANCIES }, (_, i) =>
  String(i + 1)
)
const DESCRIPTION_MAX_LENGTH = 500

const initialState: AccommodateDataState = {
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

export function AccommodateDataForm({
  className,
  locale,
  draft,
  countries,
}: {
  className?: string
  locale: Locale
  draft: AccommodateDataDefaults
  countries: CountryOption[]
}) {
  const t = useTranslations("onboarding.host.accommodate")
  const [state, formAction, isPending] = useActionState<
    AccommodateDataState,
    FormData
  >(saveAccommodateDataAction.bind(null, locale), initialState)

  const [countryCode, setCountryCode] = useState(draft.countryCode ?? "")
  const [regionId, setRegionId] = useState(draft.regionId ?? "")
  const [cityId, setCityId] = useState(draft.cityId ?? "")
  const [regions, setRegions] = useState<Option[]>([])
  const [cities, setCities] = useState<Option[]>([])

  const [addressLine, setAddressLine] = useState(draft.addressLine ?? "")
  const [postalCode, setPostalCode] = useState(draft.postalCode ?? "")
  const [spaceType, setSpaceType] = useState<string>(draft.spaceType ?? "")
  const [vacancies, setVacancies] = useState(
    draft.vacancies ? String(draft.vacancies) : ""
  )
  const [description, setDescription] = useState(draft.description ?? "")

  const errors = state.success ? {} : state.error

  const selectedCountry =
    countries.find((country) => country.code === countryCode) ?? null
  const selectedRegion = regions.find((r) => r.id === regionId) ?? null
  const selectedCity = cities.find((c) => c.id === cityId) ?? null

  const regionDisabled = !countryCode || regions.length === 0
  const cityDisabled = !regionId || cities.length === 0

  const canSubmit = Boolean(
    cityId && addressLine.trim() && spaceType && vacancies
  )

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

  useEffect(() => {
    if (!regionId) return
    let cancelled = false

    fetchOptions(`/api/geo/cities?regionId=${regionId}`).then((data) => {
      if (cancelled) return
      if (!data) return void toast.error(t("loadError"))
      setCities(data)
    })

    return () => {
      cancelled = true
    }
  }, [regionId, t])

  function handleCountryChange(code: string) {
    if (code === countryCode) return
    setCountryCode(code)
    setRegions([])
    setCities([])
    setRegionId("")
    setCityId("")
  }

  function handleRegionChange(region: Option | null) {
    const id = region?.id ?? ""
    if (id === regionId) return
    setRegionId(id)
    setCities([])
    setCityId("")
  }

  return (
    <Card className={cn("w-full max-w-2xl shadow-none ring-0", className)}>
      <form className="flex flex-col gap-(--card-spacing)" action={formAction}>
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
            <Field data-invalid={!!errors.cityId}>
              <FieldLabel htmlFor="country">{t("locationLabel")}</FieldLabel>

              <div className="grid grid-cols-1 gap-2 min-[42rem]:grid-cols-3">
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
                      {(country: CountryOption) => (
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
                  onValueChange={handleRegionChange}
                  itemToStringLabel={(region) => region.name}
                  isItemEqualToValue={(a, b) => a.id === b.id}
                  disabled={regionDisabled}
                >
                  <ComboboxInput
                    placeholder={t("regionPlaceholder")}
                    aria-label={t("regionPlaceholder")}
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

                <div className="min-w-0">
                  <Combobox
                    items={cities}
                    value={selectedCity}
                    onValueChange={(city) => setCityId(city?.id ?? "")}
                    itemToStringLabel={(city) => city.name}
                    isItemEqualToValue={(a, b) => a.id === b.id}
                    disabled={cityDisabled}
                  >
                    <ComboboxInput
                      placeholder={t("cityPlaceholder")}
                      aria-label={t("cityPlaceholder")}
                      aria-invalid={!!errors.cityId}
                      disabled={cityDisabled}
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>{t("cityEmpty")}</ComboboxEmpty>
                      <ComboboxList>
                        {(city: Option) => (
                          <ComboboxItem key={city.id} value={city}>
                            {city.name}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </div>
              </div>

              <input type="hidden" name="cityId" value={cityId} />
              <FieldError errors={messages(errors.cityId)} />
            </Field>

            <Field data-invalid={!!errors.addressLine || !!errors.postalCode}>
              <FieldLabel htmlFor="addressLine">{t("addressLabel")}</FieldLabel>

              <div className="grid grid-cols-1 gap-2 min-[42rem]:grid-cols-3">
                <Input
                  id="addressLine"
                  name="addressLine"
                  required
                  autoComplete="street-address"
                  className="min-[42rem]:col-span-2"
                  aria-invalid={!!errors.addressLine}
                  aria-label={t("addressPlaceholder")}
                  placeholder={t("addressPlaceholder")}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                />
                <Input
                  id="postalCode"
                  name="postalCode"
                  autoComplete="postal-code"
                  aria-invalid={!!errors.postalCode}
                  aria-label={t("postalCodePlaceholder")}
                  placeholder={t("postalCodePlaceholder")}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <FieldError errors={messages(errors.addressLine)} />
              <FieldError errors={messages(errors.postalCode)} />
            </Field>

            <FieldSet data-invalid={!!errors.spaceType}>
              <FieldLegend variant="label">{t("spaceTypeLabel")}</FieldLegend>
              <ToggleGroup
                variant="outline"
                className="w-full"
                value={spaceType ? [spaceType] : []}
                onValueChange={(values) => {
                  if (values[0]) setSpaceType(values[0])
                }}
              >
                {SPACE_TYPES.map(({ value, key, icon }) => (
                  <Tooltip key={value}>
                    <TooltipTrigger
                      render={
                        <ToggleGroupItem
                          value={value}
                          className="h-auto flex-1 flex-col gap-1 py-3 text-xs"
                        />
                      }
                    >
                      <HugeiconsIcon icon={icon} className="size-5" />
                      {t(`spaceTypes.${key}.short`)}
                    </TooltipTrigger>
                    <TooltipContent className="max-w-56 text-center">
                      {t(`spaceTypes.${key}.description`)}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </ToggleGroup>
              <input type="hidden" name="spaceType" value={spaceType} />
              <FieldError errors={messages(errors.spaceType)} />
            </FieldSet>

            <Field data-invalid={!!errors.vacancies}>
              <FieldLabel htmlFor="vacancies">{t("vacanciesLabel")}</FieldLabel>
              <Select
                value={vacancies}
                onValueChange={(value) => setVacancies(value ?? "")}
              >
                <SelectTrigger
                  id="vacancies"
                  className="min-[42rem]:max-w-48"
                  aria-invalid={!!errors.vacancies}
                >
                  <SelectValue placeholder={t("vacanciesPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {VACANCY_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="vacancies" value={vacancies} />
              <FieldError errors={messages(errors.vacancies)} />
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">
                {t("descriptionLabel")}
              </FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  aria-invalid={!!errors.description}
                  placeholder={t("descriptionPlaceholder")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText className="ml-auto">
                    {description.length}/{DESCRIPTION_MAX_LENGTH}
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldError errors={messages(errors.description)} />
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
