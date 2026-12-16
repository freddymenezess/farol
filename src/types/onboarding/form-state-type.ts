export type FormState<Field extends string> =
  | {
      success: false
      error: Partial<Record<Field | "form", string[]>>
      values?: Partial<Record<Field, string>>
    }
  | { success: true }
