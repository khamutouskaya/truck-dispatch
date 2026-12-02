import { httpClient } from '@/shared/api/httpClient.ts'
import type { DriverOption, Vehicle, VehicleRequest } from '../model/types.ts'

const VEHICLES_URL = '/api/vehicles'

export async function getVehicles(): Promise<Vehicle[]> {
  const response = await httpClient.get<Vehicle[]>(VEHICLES_URL)
  return response.data
}

export async function createVehicle(request: VehicleRequest): Promise<Vehicle> {
  const response = await httpClient.post<Vehicle>(VEHICLES_URL, request)
  return response.data
}

export async function updateVehicle(id: number, request: VehicleRequest): Promise<Vehicle> {
  const response = await httpClient.put<Vehicle>(`${VEHICLES_URL}/${id}`, request)
  return response.data
}

export async function deleteVehicle(id: number): Promise<void> {
  await httpClient.delete(`${VEHICLES_URL}/${id}`)
}

interface DriverNameResponse {
  id: number
  firstName: string
  lastName: string
}

export async function getDriverOptions(): Promise<DriverOption[]> {
  const response = await httpClient.get<DriverNameResponse[]>('/api/drivers')
  return response.data.map((driver) => ({
    id: driver.id,
    name: `${driver.firstName} ${driver.lastName}`,
  }))
}
