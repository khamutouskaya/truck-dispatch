import { CircleMarker, Tooltip } from 'react-leaflet'
import { formatCoordinates } from '@/shared/lib/format.ts'
import { colors } from '@/shared/styles/tokens.ts'
import type { LatLon } from '../model/types.ts'

interface PendingPointLayerProps {
  point: LatLon
}

function PendingPointLayer({ point }: PendingPointLayerProps) {
  return (
    <CircleMarker
      center={point}
      radius={10}
      pathOptions={{ color: colors.primary, weight: 2, dashArray: '4 3', fillColor: colors.accent, fillOpacity: 0.6 }}
    >
      <Tooltip permanent direction="top" offset={[0, -10]}>
        Nowe położenie: {formatCoordinates(point[0], point[1])}
      </Tooltip>
    </CircleMarker>
  )
}

export default PendingPointLayer
