import { describe, expect, it } from 'vitest'
import { matchesSearch, normalizeSearchText } from './searchText.ts'

describe('normalizeSearchText', () => {
  it('ignores case and Polish letters', () => {
    expect(normalizeSearchText('Łódź')).toBe('lodz')
    expect(normalizeSearchText('ŚWIEBODZIN')).toBe('swiebodzin')
    expect(normalizeSearchText('Gdańsk')).toBe('gdansk')
  })
})

describe('matchesSearch', () => {
  it('finds a city by any part of its name typed without Polish letters', () => {
    expect(matchesSearch('Łódź', 'lod')).toBe(true)
    expect(matchesSearch('Bielsko-Biała', 'biala')).toBe(true)
    expect(matchesSearch('Kraków', 'KRAK')).toBe(true)
  })

  it('matches everything for an empty query and nothing for a wrong one', () => {
    expect(matchesSearch('Warszawa', '  ')).toBe(true)
    expect(matchesSearch('Warszawa', 'gda')).toBe(false)
  })
})
