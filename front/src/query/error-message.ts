const GENERIC = 'Something went wrong. Try again.'

/** User-facing text for a thrown value: known use-case errors carry a message; anything else is generic (TS-033). */
export function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'kind' in error && 'message' in error && typeof error.message === 'string')
    return error.message
  return GENERIC
}

/** The `kind` of a known use-case error, if the thrown value has one. */
export function errorKind(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null && 'kind' in error && typeof error.kind === 'string' ? error.kind : undefined
}
