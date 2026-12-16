import * as rootParams from "next/root-params"
import { notFound } from "next/navigation"
import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"
import { routing } from "./routing"

const namespaces = [
  "common",
  "auth",
  "onboarding",
  "marketing",
] as const

async function loadMessages(locale: string) {
  const entries = await Promise.all(
    namespaces.map(async (ns) => {
      const mod = await import(`../../messages/${locale}/${ns}.json`)
      return [ns, mod.default] as const
    })
  )
  return Object.fromEntries(entries)
}

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const paramValue = await rootParams.locale()
    if (hasLocale(routing.locales, paramValue)) {
      locale = paramValue
    } else {
      notFound()
    }
  }

  return {
    locale,
    messages: await loadMessages(locale),
  }
})
