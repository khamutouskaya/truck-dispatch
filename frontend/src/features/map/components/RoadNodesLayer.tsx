import { CircleMarker, Tooltip } from 'react-leaflet'
import { colors } from '@/shared/styles/tokens.ts'
import type { RoadNode } from '../model/types.ts'

interface RoadNodesLayerProps {
  nodes: RoadNode[]
}

function RoadNodesLayer({ nodes }: RoadNodesLayerProps) {
  return nodes.map((node) => (
    <CircleMarker
      key={node.id}
      center={[node.lat, node.lon]}
      radius={4}
      pathOptions={{ color: colors.primary, weight: 1.5, fillColor: colors.surface, fillOpacity: 1 }}
    >
      <Tooltip>{node.name}</Tooltip>
    </CircleMarker>
  ))
}

export default RoadNodesLayer
