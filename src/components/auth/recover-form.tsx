"use client"

import { useActionState, useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { requestPasswordRecoveryAction } from "@/actions/auth/recover-action"
import { consumeAuthErrorAction } from "@/actions/auth/consume-error-action"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import type { RequestPasswordRecoveryState } from "@/types/auth-type"
import type { Locale } from "@/types/next-intl-type"

const initialState: RequestPasswordRecoveryState = {
  success: false,
  error: "",
}

export function RecoverForm({
  className,
  locale,
}: {
  className?: string
  locale: Locale
}) {
  const t = useTranslations("auth.recover")
  const [state, formAction, isPending] = useActionState<
    RequestPasswordRecoveryState,
    FormData
  >(requestPasswordRecoveryAction.bind(null, locale), initialState)

  const recoveryErrorHandled = useRef(false)

  useEffect(() => {
    if (recoveryErrorHandled.current) return

    recoveryErrorHandled.current = true

    async function consumeError() {
      const error = await consumeAuthErrorAction()

      if (error) {
        toast.error(error)
      }
    }

    consumeError()
  }, [])

  useEffect(() => {
    if (!state.success && state.error) {
      toast.error(state.error)
    } else if (state.success) {
      toast.success(t("messages.success"))
    }
  }, [state, t])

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
            <Field>
              <FieldLabel htmlFor="email">{t("emailLabel")}</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder={t("emailPlaceholder")}
              />
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-4">
          <Button
            type="submit"
            className="w-full group-invalid:pointer-events-none group-invalid:opacity-50"
            isPending={isPending}
            disabled={isPending}
            spinner
          >
            {t("submit")}
          </Button>
          <Link
            href="/sign/in"
            className={buttonVariants({ variant: "ghost" })}
          >
            {t("backToLogin")}
          </Link>
        </CardFooter>
      </form>
    </Card>
  )
}
