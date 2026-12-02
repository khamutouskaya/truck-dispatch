import { CircleMarker, Polyline, Tooltip } from 'react-leaflet'
import { colors } from '@/shared/styles/tokens.ts'
import { routeColor } from '../model/mapLabels.ts'
import type { RouteResponse } from '../model/types.ts'
import FitBounds from './FitBounds.tsx'

interface RouteLayerProps {
  route: RouteResponse
}

function RouteLayer({ route }: RouteLayerProps) {
  const start = route.nodes[0]
  const end = route.nodes[route.nodes.length - 1]
  return (
    <>
      <Polyline
        positions={route.geometryLatLon}
        interactive={false}
        pathOptions={{ color: routeColor, weight: 6, opacity: 0.9 }}
      />
      {[start, end].map((node, index) => (
        <CircleMarker
          key={node.id}
          center={[node.lat, node.lon]}
          radius={7}
          pathOptions={{ color: colors.surface, weight: 2, fillColor: routeColor, fillOpacity: 1 }}
        >
          <Tooltip permanent direction="top" offset={[0, -8]}>
            {index === 0 ? 'Start' : 'Cel'}: {node.name}
          </Tooltip>
        </CircleMarker>
      ))}
      <FitBounds
        points={route.geometryLatLon}
        fitKey={`route-${start.id}-${end.id}-${route.vehicleId}-${route.loaded}`}
      />
    </>
  )
}

export default RouteLayer
