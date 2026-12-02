import type { TransportOrder } from './types.ts'

export interface CreationResult {
  severity: 'success' | 'warning'
  message: string
}

export function creationResult(order: TransportOrder): CreationResult {
  if (order.status === 'ASSIGNED' && order.assignedDriverName !== null) {
    const vehicle =
      order.assignedVehicleRegistration === null ? '' : ` (${order.assignedVehicleRegistration})`
    return {
      severity: 'success',
      message: `Zlecenie nr ${order.id} przydzielono: ${order.assignedDriverName}${vehicle}.`,
    }
  }
  return {
    severity: 'warning',
    message:
      `Zlecenie nr ${order.id} utworzono, ale żaden kierowca nie spełnia warunków. ` +
      'Zlecenie czeka ze statusem „Nowe”.',
  }
}
