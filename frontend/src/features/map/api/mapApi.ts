import { httpClient } from '@/shared/api/httpClient.ts'
import type {
  LatLon,
  MapDriver,
  MapOrder,
  MapVehicle,
  MyProfile,
  OrderPlannedRoute,
  OrderTrack,
  RoadClosure,
  RoadClosureCreated,
  RoadClosureRequest,
  RoadEdge,
  RoadNode,
  RouteAlgorithm,
  RouteQuery,
  RouteResponse,
} from '../model/types.ts'

export async function getRoadNodes(): Promise<RoadNode[]> {
  const response = await httpClient.get<RoadNode[]>('/api/nodes')
  return [...response.data].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
}

export async function getRoadEdges(): Promise<RoadEdge[]> {
  const response = await httpClient.get<RoadEdge[]>('/api/edges')
  return response.data
}

export async function getRoute(query: RouteQuery, algorithm: RouteAlgorithm): Promise<RouteResponse> {
  const response = await httpClient.get<RouteResponse>('/api/routes', {
    params: { ...query, algorithm },
  })
  return response.data
}

export async function compareRoutes(query: RouteQuery): Promise<RouteResponse[]> {
  return Promise.all([getRoute(query, 'DIJKSTRA'), getRoute(query, 'ASTAR')])
}

export async function getDrivers(): Promise<MapDriver[]> {
  const response = await httpClient.get<MapDriver[]>('/api/drivers')
  return response.data
}

export async function getVehicles(): Promise<MapVehicle[]> {
  const response = await httpClient.get<MapVehicle[]>('/api/vehicles')
  return [...response.data].sort((a, b) => a.registrationNumber.localeCompare(b.registrationNumber, 'pl'))
}

export async function getOrders(): Promise<MapOrder[]> {
  const response = await httpClient.get<MapOrder[]>('/api/orders')
  return [...response.data].sort((a, b) => b.id - a.id)
}

export async function getOrderTrack(orderId: number): Promise<OrderTrack> {
  const response = await httpClient.get<OrderTrack>(`/api/orders/${orderId}/track`)
  return response.data
}

export async function updateDriverLocation(driverId: number, position: LatLon): Promise<MapDriver> {
  const [lat, lon] = position
  const response = await httpClient.patch<MapDriver>(`/api/drivers/${driverId}/location`, { lat, lon })
  return response.data
}

export async function getMyProfile(): Promise<MyProfile> {
  const response = await httpClient.get<MyProfile>('/api/me')
  return response.data
}

export async function getOrderPlannedRoute(orderId: number): Promise<OrderPlannedRoute> {
  const response = await httpClient.get<OrderPlannedRoute>(`/api/orders/${orderId}/route`)
  return response.data
}

export async function getClosures(): Promise<RoadClosure[]> {
  const response = await httpClient.get<RoadClosure[]>('/api/closures')
  return response.data
}

export async function createClosure(request: RoadClosureRequest): Promise<RoadClosureCreated> {
  const response = await httpClient.post<RoadClosureCreated>('/api/closures', request)
  return response.data
}

export async function deleteClosure(id: number): Promise<void> {
  await httpClient.delete(`/api/closures/${id}`)
}
