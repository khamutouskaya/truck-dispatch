import axios from 'axios'
import { httpClient } from '@/shared/api/httpClient.ts'
import type {
  AssignmentDecision,
  OrderRoute,
  RoadNode,
  TollComparison,
  TollComparisonQuery,
  TransportOrder,
  TransportOrderRequest,
} from '../model/types.ts'

const ORDERS_URL = '/api/orders'

export async function getOrders(): Promise<TransportOrder[]> {
  const response = await httpClient.get<TransportOrder[]>(ORDERS_URL)
  return response.data
}

export async function getOrder(id: number): Promise<TransportOrder> {
  const response = await httpClient.get<TransportOrder>(`${ORDERS_URL}/${id}`)
  return response.data
}

export async function createOrder(request: TransportOrderRequest): Promise<TransportOrder> {
  const response = await httpClient.post<TransportOrder>(ORDERS_URL, request)
  return response.data
}

export async function getTollComparison(query: TollComparisonQuery): Promise<TollComparison> {
  const response = await httpClient.get<TollComparison>(`${ORDERS_URL}/toll-comparison`, { params: query })
  return response.data
}

export async function cancelOrder(id: number): Promise<TransportOrder> {
  const response = await httpClient.patch<TransportOrder>(`${ORDERS_URL}/${id}/cancel`)
  return response.data
}

export async function getRoadNodes(): Promise<RoadNode[]> {
  const response = await httpClient.get<RoadNode[]>('/api/nodes')
  return [...response.data].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
}

export async function getLatestDecision(orderId: number): Promise<AssignmentDecision | null> {
  try {
    const response = await httpClient.get<AssignmentDecision>(`${ORDERS_URL}/${orderId}/assignment`)
    return response.data
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 404) {
      return null
    }
    throw e
  }
}

export async function assignOrder(orderId: number): Promise<AssignmentDecision> {
  const response = await httpClient.post<AssignmentDecision>(`${ORDERS_URL}/${orderId}/assign`)
  return response.data
}

export async function getOrderRoute(orderId: number): Promise<OrderRoute> {
  const response = await httpClient.get<OrderRoute>(`${ORDERS_URL}/${orderId}/route`)
  return response.data
}
