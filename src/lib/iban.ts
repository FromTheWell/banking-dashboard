// Show only the last 4 characters: sensitive data isn't displayed in full when not needed.
export function maskIban(iban: string): string {
  const compact = iban.replace(/\s+/g, '')
  return `•••• ${compact.slice(-4)}`
}

// Groups of 4, the way IBANs are printed: "ES9100000000000000001234" → "ES91 0000 0000 0000 0000 1234".
// Accepts any spacing, since stored IBANs may be compact or already grouped.
export function formatIban(iban: string): string {
  const compact = iban.replace(/\s+/g, '').toUpperCase()
  return compact.replace(/(.{4})(?=.)/g, '$1 ')
}
