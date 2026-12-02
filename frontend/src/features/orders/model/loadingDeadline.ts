import type { TransportOrder } from './types.ts'

export function isLoadingDeadlinePassed(order: TransportOrder, now: Date): boolean {
  return order.status === 'NEW' && new Date(order.loadingDeadline).getTime() < now.getTime()
}
