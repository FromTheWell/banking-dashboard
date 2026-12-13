import type { Money } from '../api/schemas'

export function formatMoney(
  { minorUnits, currency }: Money,
  locale = 'en-GB',
): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(
    minorUnits / 100,
  )
}

// Parses user input like "12", "12.5" or "12,50" into minor units (1250)
// without float maths: 0.1 + 0.2 !== 0.3 in JavaScript.
export function parseAmountToMinor(input: string): number | null {
  const normalised = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(normalised)) return null
  const [units, decimals = ''] = normalised.split('.')
  return Number(units) * 100 + Number(decimals.padEnd(2, '0'))
}
