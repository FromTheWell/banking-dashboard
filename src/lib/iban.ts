// Show only the last 4 characters: sensitive data isn't displayed in full when not needed.
export function maskIban(iban: string): string {
  const compact = iban.replace(/\s+/g, '');
  return `•••• ${compact.slice(-4)}`;
}