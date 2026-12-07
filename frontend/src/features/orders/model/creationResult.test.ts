import { describe, expect, it } from 'vitest'
import { creationResult } from './creationResult.ts'
import type { TransportOrder } from './types.ts'

const base: TransportOrder = {
  id: 42,
  loadingNodeId: 1,
  loadingNodeName: 'Warszawa',
  unloadingNodeId: 2,
  unloadingNodeName: 'Gdańsk',
  cargoWeightKg: 10000,
  cargoVolumeM3: 30,
  requiredVehicleType: 'TILT',
  loadingDeadline: '2026-11-18T18:00:00',
  deliveryDeadline: '2026-11-19T10:00:00',
  estimatedLoadingMin: null,
  estimatedUnloadingMin: null,
  routeMode: 'SHORTEST',
  avoidTolls: false,
  status: 'NEW',
  assignedDriverId: null,
  assignedDriverName: null,
  assignedVehicleRegistration: null,
  createdAt: '2026-11-18T10:00:00',
}

describe('creationResult', () => {
  it('names the assigned driver and vehicle', () => {
    const order: TransportOrder = {
      ...base,
      status: 'ASSIGNED',
      assignedDriverId: 1,
      assignedDriverName: 'Jan Kowalski',
      assignedVehicleRegistration: 'WX 12345',
    }
    expect(creationResult(order)).toEqual({
      severity: 'success',
      message: 'Zlecenie nr 42 przydzielono: Jan Kowalski (WX 12345).',
    })
  })

  it('warns when no driver passed the filters', () => {
    expect(creationResult(base)).toEqual({
      severity: 'warning',
      message:
        'Zlecenie nr 42 utworzono, ale żaden kierowca nie spełnia warunków. ' +
        'Zlecenie czeka ze statusem „Nowe”.',
    })
  })
})
