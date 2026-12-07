import { describe, expect, it } from 'vitest'
import { isLoadingDeadlinePassed } from './loadingDeadline.ts'
import type { OrderStatus, TransportOrder } from './types.ts'

function order(status: OrderStatus, loadingDeadline: string): TransportOrder {
  return {
    id: 5,
    loadingNodeId: 1,
    loadingNodeName: 'Poznań',
    unloadingNodeId: 2,
    unloadingNodeName: 'Katowice',
    cargoWeightKg: 22000,
    cargoVolumeM3: 75,
    requiredVehicleType: 'CONTAINER',
    loadingDeadline,
    deliveryDeadline: '2026-11-21T10:00:00',
    estimatedLoadingMin: null,
    estimatedUnloadingMin: null,
    routeMode: 'SHORTEST',
    avoidTolls: false,
    status,
    assignedDriverId: null,
    assignedDriverName: null,
    assignedVehicleRegistration: null,
    createdAt: '2026-11-04T13:11:37',
  }
}

const now = new Date('2026-11-20T12:00:00')

describe('isLoadingDeadlinePassed', () => {
  it('is true for a new order whose loading deadline is in the past', () => {
    expect(isLoadingDeadlinePassed(order('NEW', '2026-11-05T01:11:37'), now)).toBe(true)
  })

  it('is false when the deadline is still ahead', () => {
    expect(isLoadingDeadlinePassed(order('NEW', '2026-11-20T15:00:00'), now)).toBe(false)
  })

  it('is false for orders that are no longer waiting for a driver', () => {
    expect(isLoadingDeadlinePassed(order('DONE', '2026-11-05T01:11:37'), now)).toBe(false)
    expect(isLoadingDeadlinePassed(order('CANCELLED', '2026-11-05T01:11:37'), now)).toBe(false)
  })
})
