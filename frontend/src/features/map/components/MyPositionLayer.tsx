import { CircleMarker, Tooltip } from 'react-leaflet'
import { colors } from '@/shared/styles/tokens.ts'
import type { LatLon } from '../model/types.ts'

interface MyPositionLayerProps {
  position: LatLon
}

function MyPositionLayer({ position }: MyPositionLayerProps) {
  return (
    <CircleMarker
      center={position}
      radius={9}
      pathOptions={{ color: colors.surface, weight: 3, fillColor: colors.primary, fillOpacity: 1 }}
    >
      <Tooltip permanent direction="top" offset={[0, -10]}>
        Tu jesteś
      </Tooltip>
    </CircleMarker>
  )
}

export default MyPositionLayer
