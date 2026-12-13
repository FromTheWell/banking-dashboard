// Must match the length of $bank-colors in styles/_tokens.scss.
export const BANK_COLOR_COUNT = 8

/**
 * Picks a colour for a bank from its name, so the same bank always gets the
 * same colour without a lookup table to maintain. Two banks can share a colour;
 * the initial and the bank name beside it still tell them apart.
 */
export function bankColorIndex(bankName: string): number {
  let hash = 0
  for (let i = 0; i < bankName.length; i++) {
    // `>>> 0` keeps the hash a non-negative 32-bit integer.
    hash = (hash * 31 + bankName.charCodeAt(i)) >>> 0
  }
  return hash % BANK_COLOR_COUNT
}

/** First letter of the bank's name, for its avatar. */
export function bankInitial(bankName: string): string {
  return bankName.trim().charAt(0).toUpperCase()
}
