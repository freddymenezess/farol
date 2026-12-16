import { useTranslations } from "next-intl"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Login01Icon,
  UserAdd01Icon,
  Rocket01Icon,
} from "@hugeicons/core-free-icons"

import { Link } from "@/i18n/navigation"
import { ROUTES } from "@/lib/utils"

const DEV_LINKS = [
  { label: "Login", href: ROUTES.auth.login, icon: Login01Icon },
  { label: "Registo", href: ROUTES.auth.register, icon: UserAdd01Icon },
  { label: "Onboarding", href: ROUTES.onboarding.role, icon: Rocket01Icon },
] as const

export default function Page() {
  const t = useTranslations("marketing")

  return (
    <section className="flex min-h-screen flex-col items-center gap-8 p-6">
      <h1 className="font-heading text-4xl font-bold text-primary">
        {t("title")}
      </h1>

      <nav className="flex justify-center gap-3">
        {DEV_LINKS.map(({ label, href, icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-muted"
          >
            <HugeiconsIcon icon={icon} size={18} />
            {label}
          </Link>
        ))}
      </nav>
    </section>
  )
}
