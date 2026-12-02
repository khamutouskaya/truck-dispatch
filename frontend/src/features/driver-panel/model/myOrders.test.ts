import { describe, expect, it } from 'vitest'
import { currentOrder, isActive } from './myOrders.ts'
import type { MyOrder, OrderStatus } from './types.ts'

function order(id: number, status: OrderStatus): MyOrder {
  return {
    id,
    loadingNodeName: 'A',
    unloadingNodeName: 'B',
    cargoWeightKg: 1000,
    cargoVolumeM3: 10,
    requiredVehicleType: 'TILT',
    loadingDeadline: '2026-11-18T10:00:00',
    deliveryDeadline: '2026-11-18T18:00:00',
    status,
    createdAt: '2026-11-18T08:00:00',
  }
}

describe('currentOrder', () => {
  it('prefers the order in progress over an assigned one', () => {
    expect(currentOrder([order(3, 'ASSIGNED'), order(2, 'IN_PROGRESS'), order(1, 'DONE')])?.id).toBe(2)
  })

  it('returns the assigned order when nothing is in progress', () => {
    expect(currentOrder([order(3, 'ASSIGNED'), order(1, 'DONE')])?.id).toBe(3)
  })

  it('returns null when there is no active order', () => {
    expect(currentOrder([order(1, 'DONE'), order(2, 'CANCELLED')])).toBeNull()
  })
})

describe('isActive', () => {
  it('is true only for assigned and in-progress orders', () => {
    expect(isActive(order(1, 'ASSIGNED'))).toBe(true)
    expect(isActive(order(1, 'IN_PROGRESS'))).toBe(true)
    expect(isActive(order(1, 'DONE'))).toBe(false)
  })
})
