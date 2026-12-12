import { describe, expect, it } from 'vitest';
import { maskIban } from './iban';

describe('maskIban', () => {
  it('shows only the last 4 characters', () => {
    expect(maskIban('ES91 0000 0000 0000 0000 1234')).toBe('•••• 1234');
  });

  it('ignores spaces when picking the last 4 characters', () => {
    // The last group here has only 2 characters.
    expect(maskIban('GB29 KEST 0000 0000 0078 90')).toBe('•••• 7890');
  });

  it('handles an IBAN without spaces', () => {
    expect(maskIban('ES9100000000000000001234')).toBe('•••• 1234');
  });

  it('does not reveal more than the input has when it is very short', () => {
    expect(maskIban('AB1')).toBe('•••• AB1');
  });
});
