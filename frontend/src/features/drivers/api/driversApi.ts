import { httpClient } from '@/shared/api/httpClient.ts'
import type {
  Driver,
  DriverOrder,
  DriverRequest,
  DriverStatus,
  DriverVehicle,
  DriverVehicleAssignment,
} from '../model/types.ts'

const DRIVERS_URL = '/api/drivers'

export async function getDrivers(): Promise<Driver[]> {
  const response = await httpClient.get<Driver[]>(DRIVERS_URL)
  return response.data
}

export async function createDriver(request: DriverRequest): Promise<Driver> {
  const response = await httpClient.post<Driver>(DRIVERS_URL, request)
  return response.data
}

export async function updateDriver(id: number, request: DriverRequest): Promise<Driver> {
  const response = await httpClient.put<Driver>(`${DRIVERS_URL}/${id}`, request)
  return response.data
}

export async function updateDriverStatus(id: number, status: DriverStatus): Promise<Driver> {
  const response = await httpClient.patch<Driver>(`${DRIVERS_URL}/${id}/status`, { status })
  return response.data
}

export async function deleteDriver(id: number): Promise<void> {
  await httpClient.delete(`${DRIVERS_URL}/${id}`)
}

export async function getDriver(id: number): Promise<Driver> {
  const response = await httpClient.get<Driver>(`${DRIVERS_URL}/${id}`)
  return response.data
}

export async function assignDriverVehicle(id: number, vehicleId: number | null): Promise<DriverVehicleAssignment> {
  const response = await httpClient.put<DriverVehicleAssignment>(`${DRIVERS_URL}/${id}/vehicle`, { vehicleId })
  return response.data
}

export async function getVehicles(): Promise<DriverVehicle[]> {
  const response = await httpClient.get<DriverVehicle[]>('/api/vehicles')
  return [...response.data].sort((a, b) => a.registrationNumber.localeCompare(b.registrationNumber, 'pl'))
}

export async function getDriverOrders(driverId: number): Promise<DriverOrder[]> {
  const response = await httpClient.get<DriverOrder[]>('/api/orders')
  return response.data.filter((order) => order.assignedDriverId === driverId).sort((a, b) => b.id - a.id)
}
