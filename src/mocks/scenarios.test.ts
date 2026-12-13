import { describe, expect, it } from 'vitest'
import { demoPayeeFrom, scenarioFrom } from './scenarios'

describe('scenarioFrom', () => {
  it('reads a known scenario from the query string', () => {
    expect(scenarioFrom('?scenario=error')).toBe('error')
    expect(scenarioFrom('?q=market&scenario=slow')).toBe('slow')
  })

  it('falls back to normal when the scenario is missing or unknown', () => {
    expect(scenarioFrom('')).toBe('normal')
    expect(scenarioFrom('?scenario=explode')).toBe('normal')
    expect(scenarioFrom('?scenario=ERROR')).toBe('normal')
  })
})

describe('demoPayeeFrom', () => {
  it('recognises demo payees, ignoring case and outer spaces', () => {
    expect(demoPayeeFrom('Declined Ltd')).toBe('declined')
    expect(demoPayeeFrom('  timeout ltd ')).toBe('timeout')
  })

  it('treats any other payee as a normal one', () => {
    expect(demoPayeeFrom('Acme Ltd')).toBeUndefined()
    expect(demoPayeeFrom('Declined')).toBeUndefined()
  })
})
