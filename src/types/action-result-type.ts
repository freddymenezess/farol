export type ActionResult<TData = never, TError = string, TValues = never> =
  | {
      success: true
      data: TData
    }
  | {
      success: false
      error: TError
      values?: TValues
    }

export type ResendCodeResult = ActionResult<
  { retryAfter: number },
  string,
  { retryAfter: number }
>
