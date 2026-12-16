import { cache } from "react"
import { redirect } from "@/i18n/navigation"
import { ROUTES } from "@/lib/utils"
import { createClient } from "@/lib/supabase/server"

import type { Locale } from "@/types/next-intl-type"

export const getCurrentUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})

export async function requireUser(locale: Locale) {
  const user = await getCurrentUser()

  if (!user) redirect({ href: ROUTES.auth.login, locale })
    
  return user
}
