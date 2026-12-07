import { describe, expect, it } from 'vitest'
import { delayColor, delayLevel, fastRoadColor, hasTrack, isTrackLive, otherRoadColor, roadColor } from './mapLabels.ts'

describe('delayLevel', () => {
  it('splits delayFactor into three levels', () => {
    expect(delayLevel(1.0)).toBe('free')
    expect(delayLevel(1.09)).toBe('free')
    expect(delayLevel(1.1)).toBe('slow')
    expect(delayLevel(1.29)).toBe('slow')
    expect(delayLevel(1.3)).toBe('jam')
  })

  it('treats a road faster than forecast as free', () => {
    expect(delayLevel(0.9)).toBe('free')
  })
})

describe('roadColor', () => {
  it('separates motorways and expressways from other roads', () => {
    expect(roadColor('MOTORWAY', 1.0)).toBe(fastRoadColor)
    expect(roadColor('EXPRESSWAY', 1.0)).toBe(fastRoadColor)
    expect(roadColor('NATIONAL', 1.0)).toBe(otherRoadColor)
    expect(roadColor('REGIONAL', 1.0)).toBe(otherRoadColor)
    expect(fastRoadColor).not.toBe(otherRoadColor)
  })

  it('shows learned delays on any road', () => {
    expect(roadColor('MOTORWAY', 1.2)).toBe(delayColor('slow'))
    expect(roadColor('NATIONAL', 1.4)).toBe(delayColor('jam'))
  })
})

describe('isTrackLive', () => {
  it('is true while the driver is still on the way', () => {
    expect(isTrackLive('ASSIGNED')).toBe(true)
    expect(isTrackLive('IN_PROGRESS')).toBe(true)
    expect(isTrackLive('DONE')).toBe(false)
    expect(isTrackLive('CANCELLED')).toBe(false)
  })
})

describe('hasTrack', () => {
  it('is true only for orders that got a driver', () => {
    expect(hasTrack('NEW')).toBe(false)
    expect(hasTrack('CANCELLED')).toBe(false)
    expect(hasTrack('ASSIGNED')).toBe(true)
    expect(hasTrack('IN_PROGRESS')).toBe(true)
    expect(hasTrack('DONE')).toBe(true)
  })
})
