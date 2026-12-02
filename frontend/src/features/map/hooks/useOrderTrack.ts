import { useCallback } from 'react'
import { useApi } from '@/shared/hooks/useApi.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { getOrderTrack } from '../api/mapApi.ts'
import { isTrackLive } from '../model/mapLabels.ts'
import type { OrderTrack } from '../model/types.ts'

const LIVE_REFRESH_MS = 10_000

export function useOrderTrack(orderId: number | null) {
  const fetcher = useCallback(
    () => (orderId === null ? Promise.resolve(null) : getOrderTrack(orderId)),
    [orderId],
  )
  const { data, error, reload } = useApi<OrderTrack | null>(fetcher)
  const track = data !== null && data.orderId === orderId ? data : null
  useAutoReload(reload, LIVE_REFRESH_MS, track !== null && isTrackLive(track.status))
  return { track, error, reload }
}
