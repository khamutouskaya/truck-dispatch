import { useCallback } from 'react'
import { useApi } from '@/shared/hooks/useApi.ts'
import { getOrderPlannedRoute } from '../api/mapApi.ts'
import type { OrderPlannedRoute } from '../model/types.ts'

export function useOrderPlannedRoute(orderId: number | null) {
  const fetcher = useCallback(
    () => (orderId === null ? Promise.resolve(null) : getOrderPlannedRoute(orderId)),
    [orderId],
  )
  const { data, error } = useApi<OrderPlannedRoute | null>(fetcher)
  const plannedRoute = data !== null && data.orderId === orderId ? data : null
  return { plannedRoute, error }
}
