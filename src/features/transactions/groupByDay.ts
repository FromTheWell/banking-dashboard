import type { Transaction } from '../../api/schemas'

export type DayGroup = {
  /** Local calendar day, "YYYY-MM-DD": also valid for <time dateTime>. */
  day: string
  transactions: Transaction[]
}

const pad = (n: number) => String(n).padStart(2, '0')

/** The calendar day of a date in the user's time zone, as "YYYY-MM-DD". */
export function localDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Groups transactions by the local day they happened, keeping the order they
 * came in (the API sorts them). Days are in the user's time zone, so a payment
 * at 23:30 in Madrid counts on that day even though it is the next day in UTC.
 */
export function groupByDay(transactions: Transaction[]): DayGroup[] {
  const groups = new Map<string, Transaction[]>()
  for (const t of transactions) {
    const day = localDay(new Date(t.date))
    const group = groups.get(day)
    if (group) group.push(t)
    else groups.set(day, [t])
  }
  return [...groups].map(([day, items]) => ({ day, transactions: items }))
}

const sameYearFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
})
const otherYearFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** "Today", "Yesterday", "12 December", or "12 December 2025" for another year. */
export function dayLabel(day: string, now: Date): string {
  const [year, month, date] = day.split('-').map(Number)
  // Local midnight of that day, built from its parts so it isn't read as UTC.
  const value = new Date(year, month - 1, date)
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  )

  if (day === localDay(now)) return 'Today'
  if (day === localDay(yesterday)) return 'Yesterday'
  return (year === now.getFullYear() ? sameYearFormat : otherYearFormat).format(
    value,
  )
}
