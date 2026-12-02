import type { MyOrder, OrderStatus } from './types.ts'

const ACTIVE: OrderStatus[] = ['IN_PROGRESS', 'ASSIGNED']

export function isActive(order: MyOrder): boolean {
  return ACTIVE.includes(order.status)
}

export function currentOrder(orders: MyOrder[]): MyOrder | null {
  for (const status of ACTIVE) {
    const found = orders.find((order) => order.status === status)
    if (found !== undefined) {
      return found
    }
  }
  return null
}
