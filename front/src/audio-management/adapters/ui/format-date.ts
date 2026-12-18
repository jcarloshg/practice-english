export const UNKNOWN_DATE = 'Unknown'

/** Readable local date and time of an ISO-8601 string; "Unknown" when missing or invalid. */
export function formatDateTime(iso: string | undefined, locale?: string): string {
  if (!iso) return UNKNOWN_DATE
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return UNKNOWN_DATE
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
