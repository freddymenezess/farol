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

export { cn } from "cn"
