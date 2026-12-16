"use client"

import { useTransition } from "react"
import { TelegramIcon, Home04Icon } from "@hugeicons/core-free-icons"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { RoleOption } from "@/components/onboarding/role-option"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { RadioGroup } from "@/components/ui/radio-group"
import { chooseRole } from "@/actions/onboarding/choose-role-action"
import { cn } from "@/lib/utils"

import type { OnboardingRole } from "@/generated/prisma/enums"
import type { Locale } from "@/types/next-intl-type"

export function ChoosePaperForm({
  className,
  locale,
  role = "EMIGRANT",
}: {
  className?: string
  locale: Locale
  role: OnboardingRole
}) {
  const t = useTranslations("onboarding.role")
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const state = await chooseRole(locale, formData)

      if (!state.success) toast.error(state.error)
    })
  }

  return (
    <Card className={cn("w-full max-w-md shadow-none ring-0 bg-transparent", className)}>
      <CardHeader>
        <CardTitle id="role-title" className="text-xl font-semibold">
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>

      <CardContent>
        <form id="role-form" onSubmit={handleSubmit}>
          <RadioGroup
            name="role"
            defaultValue={role}
            aria-labelledby="role-title"
            className="gap-4"
          >
            <RoleOption
              value="EMIGRANT"
              title={t("emigrant.title")}
              description={t("emigrant.description")}
              icon={TelegramIcon}
            />
            <RoleOption
              value="HOST"
              title={t("host.title")}
              description={t("host.description")}
              icon={Home04Icon}
            />
          </RadioGroup>
        </form>
      </CardContent>

      <CardFooter>
        <Button
          type="submit"
          form="role-form"
          className="w-full"
          disabled={isPending}
          spinner={isPending}
        >
          {t("continue")}
        </Button>
      </CardFooter>
    </Card>
  )
}
