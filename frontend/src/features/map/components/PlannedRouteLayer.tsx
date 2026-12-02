import { useMemo } from 'react'
import { Polyline } from 'react-leaflet'
import { routeColor } from '../model/mapLabels.ts'
import type { LatLon, OrderPlannedRoute } from '../model/types.ts'
import FitBounds from './FitBounds.tsx'

interface PlannedRouteLayerProps {
  route: OrderPlannedRoute
}

function PlannedRouteLayer({ route }: PlannedRouteLayerProps) {
  const line = useMemo<LatLon[]>(() => route.edges.flatMap((edge) => edge.geometryLatLon), [route])
  if (line.length === 0) {
    return null
  }
  return (
    <>
      <Polyline positions={line} interactive={false} pathOptions={{ color: routeColor, weight: 6, opacity: 0.75 }} />
      <FitBounds points={line} fitKey={`planned-${route.orderId}`} />
    </>
  )
}

export default PlannedRouteLayer
