const pad = (n: number) => String(n).padStart(2, '0')

/**
 * "12/12/2026 - 07:00h": day/month/year and 24-hour time, in the user's time
 * zone. Built from the date's parts rather than Intl, because no locale
 * produces this exact pattern.
 */
export function formatDateTime(date: Date): string {
  const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}h`
  return `${day} - ${time}`
}
