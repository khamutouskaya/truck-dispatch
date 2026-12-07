import { describe, expect, it } from 'vitest'
import { currentClosures, emptyClosureForm, toClosureRequest, validateClosureForm } from './closureForm.ts'
import type { RoadClosure } from './types.ts'

const form = emptyClosureForm('2026-12-05T08:00', '2026-12-05T18:00')

describe('validateClosureForm', () => {
  it('accepts a full closure', () => {
    expect(validateClosureForm(form)).toEqual({})
  })

  it('requires the end after the start', () => {
    expect(validateClosureForm({ ...form, endAt: '2026-12-05T07:00' }).endAt).toBeDefined()
  })
})

describe('toClosureRequest', () => {
  it('builds the request with seconds and a trimmed reason', () => {
    expect(toClosureRequest(7, { ...form, reason: '  Remont mostu ' })).toEqual({
      edgeId: 7,
      startAt: '2026-12-05T08:00:00',
      endAt: '2026-12-05T18:00:00',
      reason: 'Remont mostu',
    })
  })

  it('sends no reason when it is empty', () => {
    expect(toClosureRequest(7, form).reason).toBeNull()
  })
})

describe('currentClosures', () => {
  it('keeps active and planned closures and hides finished ones', () => {
    const closure = (id: number, endAt: string): RoadClosure => ({
      id,
      edgeId: 1,
      fromNodeId: 1,
      fromNodeName: 'A',
      toNodeId: 2,
      toNodeName: 'B',
      startAt: '2026-12-01T08:00:00',
      endAt,
      reason: null,
      active: false,
      createdAt: '2026-12-01T07:00:00',
    })
    const now = new Date(2026, 11, 3, 12, 0)

    expect(
      currentClosures([closure(1, '2026-12-02T08:00:00'), closure(2, '2026-12-04T08:00:00')], now).map((c) => c.id),
    ).toEqual([2])
  })
})
