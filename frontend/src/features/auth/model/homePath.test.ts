import { describe, expect, it } from 'vitest'
import { homePath } from './homePath.ts'

describe('homePath', () => {
  it('sends the dispatcher to the orders list', () => {
    expect(homePath('DISPATCHER')).toBe('/zlecenia')
  })

  it('sends the driver to the driver panel', () => {
    expect(homePath('DRIVER')).toBe('/panel-kierowcy')
  })
})
