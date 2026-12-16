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
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { DatePickerField } from "@/components/onboarding/date-picker-field"
import { cn, messages } from "@/lib/utils"
import { savePersonalDataAction } from "@/actions/onboarding/host/save-personal-data-action"

import type { Locale } from "@/types/next-intl-type"
import type { PersonalDataState } from "@/types/onboarding/host-type"
import type { HostPersonalDefaults } from "@/lib/schemas/onboarding/host/personal-data-schema"

const initialState: PersonalDataState = {
  success: false,
  error: {},
}

export function PersonalDataForm({
  className,
  locale,
  draft,
}: {
  className?: string
  locale: Locale
  draft: HostPersonalDefaults
}) {
  const t = useTranslations("onboarding.host.personal")
  const [state, formAction, isPending] = useActionState<
    PersonalDataState,
    FormData
  >(savePersonalDataAction.bind(null, locale), initialState)

  const [firstName, setFirstName] = useState(draft.firstName ?? "")
  const [lastName, setLastName] = useState(draft.lastName ?? "")
  const [middleNames, setMiddleNames] = useState(draft.middleNames ?? "")
  const [birthDate, setBirthDate] = useState(draft.birthDate ?? "")

  const currentYear = new Date().getFullYear()
  const errors = state.success ? {} : state.error

  const canSubmit = Boolean(
    firstName.trim() &&
    middleNames.trim() &&
    lastName.trim() &&
    birthDate
  )

  useEffect(() => {
    if (errors.form?.[0]) toast.error(errors.form[0])
  }, [errors.form])

  return (
    <Card className={cn("w-full max-w-2xl shadow-none ring-0", className)}>
      <form
        className="flex flex-col gap-(--card-spacing)"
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
            <Field
              data-invalid={
                !!errors.firstName || !!errors.middleNames || !!errors.lastName
              }
            >
              <FieldLabel htmlFor="firstName">{t("nameLabel")}</FieldLabel>
              <div className="grid grid-cols-1 gap-2 min-[42rem]:grid-cols-3">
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
                  id="middleNames"
                  name="middleNames"
                  required
                  aria-invalid={!!errors.middleNames}
                  aria-label={t("middleNamesPlaceholder")}
                  placeholder={t("middleNamesPlaceholder")}
                  value={middleNames}
                  onChange={(e) => setMiddleNames(e.target.value)}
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
              <FieldError errors={messages(errors.middleNames)} />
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
