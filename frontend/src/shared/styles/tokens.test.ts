import { describe, expect, it } from 'vitest'
import { cssVariables } from './tokens.ts'

describe('cssVariables', () => {
  const variables = cssVariables()

  it('names color variables in kebab case', () => {
    expect(variables['--color-primary']).toBe('#303426')
    expect(variables['--color-surface-panel']).toBe('#FAFAF8')
    expect(variables['--color-text-secondary']).toBe('#6E7066')
  })

  it('creates background and text variables for every status tone', () => {
    expect(variables['--status-positive-bg']).toBe('#E6F2E9')
    expect(variables['--status-positive-text']).toBe('#267346')
    expect(variables['--status-negative-text']).toBe('#A15B50')
  })

  it('adds units to radius and spacing', () => {
    expect(variables['--radius-pill']).toBe('30px')
    expect(variables['--space-lg']).toBe('16px')
  })

  it('exposes shadows', () => {
    expect(variables['--shadow-base']).toBe('0 2px 6px rgba(48, 52, 38, 0.06)')
  })
})
