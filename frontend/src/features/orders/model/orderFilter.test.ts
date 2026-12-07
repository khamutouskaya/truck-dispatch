import { describe, expect, it } from 'vitest'
import { emptyOrderFilter, filterOrders, newestFirst } from './orderFilter.ts'
import type { OrderStatus, TransportOrder, VehicleType } from './types.ts'

function order(
  id: number,
  status: OrderStatus,
  vehicleType: VehicleType,
  from: [number, string],
  to: [number, string],
  driverName: string | null = null,
  registration: string | null = null,
): TransportOrder {
  return {
    id,
    loadingNodeId: from[0],
    loadingNodeName: from[1],
    unloadingNodeId: to[0],
    unloadingNodeName: to[1],
    cargoWeightKg: 10000,
    cargoVolumeM3: 30,
    requiredVehicleType: vehicleType,
    loadingDeadline: '2026-11-18T18:00:00',
    deliveryDeadline: '2026-11-19T10:00:00',
    estimatedLoadingMin: null,
    estimatedUnloadingMin: null,
    routeMode: 'SHORTEST',
    avoidTolls: false,
    status,
    assignedDriverId: driverName === null ? null : 1,
    assignedDriverName: driverName,
    assignedVehicleRegistration: registration,
    createdAt: '2026-11-18T10:00:00',
  }
}

const warszawa: [number, string] = [1, 'Warszawa']
const gdansk: [number, string] = [2, 'Gdańsk']
const krakow: [number, string] = [3, 'Kraków']

const orders = [
  order(11, 'ASSIGNED', 'TILT', warszawa, gdansk, 'Jan Kowalski', 'WX 12345'),
  order(12, 'NEW', 'REFRIGERATOR', krakow, warszawa),
  order(13, 'DONE', 'TILT', warszawa, krakow, 'Piotr Nowak', 'KR 23456'),
]

function ids(result: TransportOrder[]): number[] {
  return result.map((o) => o.id)
}

describe('filterOrders', () => {
  it('returns all orders with an empty filter', () => {
    expect(ids(filterOrders(orders, emptyOrderFilter))).toEqual([11, 12, 13])
  })

  it('filters by status, body type and points', () => {
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, status: 'NEW' }))).toEqual([12])
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, vehicleType: 'TILT' }))).toEqual([11, 13])
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, loadingNodeId: 1 }))).toEqual([11, 13])
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, unloadingNodeId: 1 }))).toEqual([12])
  })

  it('searches the number, driver, vehicle and point names', () => {
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, search: '12' }))).toEqual([11, 12])
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, search: 'nowak' }))).toEqual([13])
    expect(ids(filterOrders(orders, { ...emptyOrderFilter, search: 'gdańsk' }))).toEqual([11])
  })

  it('combines all fields', () => {
    const filter = { ...emptyOrderFilter, vehicleType: 'TILT' as const, search: 'kraków' }
    expect(ids(filterOrders(orders, filter))).toEqual([13])
  })
})

describe('newestFirst', () => {
  it('puts the newest order on top', () => {
    expect(ids(newestFirst([orders[1], orders[0], orders[2]]))).toEqual([13, 12, 11])
  })
})
