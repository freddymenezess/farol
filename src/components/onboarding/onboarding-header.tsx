"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Link, usePathname } from "@/i18n/navigation"
import {
  isOnboardingPath,
  previousPath,
  roleFromPath,
} from "@/lib/onboarding-steps"

export function OnboardingHeader() {
  const t = useTranslations("onboarding.steps")
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  if (!isOnboardingPath(pathname)) return null

  const back = previousPath(roleFromPath(pathname), pathname)

  if (!back) return null

  return (
    <header
      className={cn(
        "sticky top-0 z-10 w-full border-b border-b-transparent bg-card p-6 transition-colors",
        scrolled && "border-border"
      )}
    >
      <Link href={back} aria-label={t("back")}>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={24} className="-ml-2" />
      </Link>
    </header>
  )
}
