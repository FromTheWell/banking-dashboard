import type { Money } from '../api/schemas';

export function formatMoney({ minorUnits, currency }: Money, locale = 'en-GB'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(minorUnits / 100);
}