import { httpClient } from '@/shared/api/httpClient.ts'
import type { CityOption, LocationRequest, MyDriver, MyOrder, MyProfile } from '../model/types.ts'

export async function getMyProfile(): Promise<MyProfile> {
  const response = await httpClient.get<MyProfile>('/api/me')
  return response.data
}

export async function getMyOrders(): Promise<MyOrder[]> {
  const response = await httpClient.get<MyOrder[]>('/api/me/orders')
  return response.data
}

export async function updateMyLocation(request: LocationRequest): Promise<MyDriver> {
  const response = await httpClient.patch<MyDriver>('/api/me/location', request)
  return response.data
}

export async function getCities(): Promise<CityOption[]> {
  const response = await httpClient.get<CityOption[]>('/api/nodes')
  return [...response.data].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
}
