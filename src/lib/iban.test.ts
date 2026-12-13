import { describe, expect, it } from 'vitest'
import { formatIban, maskIban } from './iban'

describe('maskIban', () => {
  it('shows only the last 4 characters', () => {
    expect(maskIban('ES91 0000 0000 0000 0000 1234')).toBe('•••• 1234')
  })

  it('ignores spaces when picking the last 4 characters', () => {
    // The last group here has only 2 characters.
    expect(maskIban('GB29 KEST 0000 0000 0078 90')).toBe('•••• 7890')
  })

  it('handles an IBAN without spaces', () => {
    expect(maskIban('ES9100000000000000001234')).toBe('•••• 1234')
  })

  it('does not reveal more than the input has when it is very short', () => {
    expect(maskIban('AB1')).toBe('•••• AB1')
  })
})

describe('formatIban', () => {
  it('groups a compact IBAN in fours', () => {
    expect(formatIban('ES9100000000000000001234')).toBe(
      'ES91 0000 0000 0000 0000 1234',
    )
  })

  it('regroups an IBAN with irregular spacing, in upper case', () => {
    expect(formatIban(' gb29kest 0000 00000078 90 ')).toBe(
      'GB29 KEST 0000 0000 0078 90',
    )
  })

  it('leaves no trailing space when the length is a multiple of 4', () => {
    expect(formatIban('DE89370400440532013000')).toBe(
      'DE89 3704 0044 0532 0130 00',
    )
    expect(formatIban('ABCD1234')).toBe('ABCD 1234')
  })
})
