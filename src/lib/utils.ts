export function safeNext(next: string | null | undefined) {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  ) {
    return null
  }
  return next
}

export const messages = (errors?: string[]) =>
  errors?.map((err) => ({ message: err }))

export function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

export const ROUTES = {
  home: "/",
  auth: {
    login: "/sign/in",
    register: "/sign/up",
    identity: "/sign/up/identity",
    recover: "/password/recover",
    reset: "/password/reset",
  },
  onboarding: {
    role: "/onboarding/role",
    emigrant: {
      personal: "/onboarding/emigrant/data/personal",
      emigration: "/onboarding/emigrant/data/emigration",
    },
    host: {
      personal: "/onboarding/host/data/personal",
      accommodate: "/onboarding/host/data/accommodate",
      identity: "/onboarding/host/docs/identity",
      residence: "/onboarding/host/docs/residence",
    },
  },
  emigrant: "/emigrant",
  host: "/host",
  admin: {
    root: "/admin",
    super: "/admin/super",
  },
} as const

type PathsOf<T> = T extends string
  ? T
  : { [K in keyof T]: PathsOf<T[K]> }[keyof T]

export type Route = PathsOf<typeof ROUTES>

export { cn } from "cn"
