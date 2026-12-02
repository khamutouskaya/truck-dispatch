import type { OrderStatus, TransportOrder, VehicleType } from './types.ts'

export interface OrderFilter {
  status: OrderStatus | 'ALL'
  vehicleType: VehicleType | 'ALL'
  loadingNodeId: number | 'ALL'
  unloadingNodeId: number | 'ALL'
  search: string
}

export const emptyOrderFilter: OrderFilter = {
  status: 'ALL',
  vehicleType: 'ALL',
  loadingNodeId: 'ALL',
  unloadingNodeId: 'ALL',
  search: '',
}

export function filterOrders(orders: TransportOrder[], filter: OrderFilter): TransportOrder[] {
  const search = filter.search.trim().toLowerCase()
  return orders.filter((order) => {
    if (filter.status !== 'ALL' && order.status !== filter.status) {
      return false
    }
    if (filter.vehicleType !== 'ALL' && order.requiredVehicleType !== filter.vehicleType) {
      return false
    }
    if (filter.loadingNodeId !== 'ALL' && order.loadingNodeId !== filter.loadingNodeId) {
      return false
    }
    if (filter.unloadingNodeId !== 'ALL' && order.unloadingNodeId !== filter.unloadingNodeId) {
      return false
    }
    if (search === '') {
      return true
    }
    const haystack = [
      String(order.id),
      order.assignedDriverName ?? '',
      order.assignedVehicleRegistration ?? '',
      order.loadingNodeName,
      order.unloadingNodeName,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

export function newestFirst(orders: TransportOrder[]): TransportOrder[] {
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
}
