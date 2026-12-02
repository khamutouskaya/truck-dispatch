import { useMemo } from 'react'
import { CircleMarker, Polyline, Tooltip } from 'react-leaflet'
import { formatDateTime } from '@/shared/lib/format.ts'
import { colors } from '@/shared/styles/tokens.ts'
import { trackColor } from '../model/mapLabels.ts'
import type { LatLon, OrderTrack } from '../model/types.ts'
import FitBounds from './FitBounds.tsx'

interface TrackLayerProps {
  track: OrderTrack
}

function TrackLayer({ track }: TrackLayerProps) {
  const line = useMemo<LatLon[]>(() => track.points.map((p) => [p.lat, p.lon]), [track])
  const last = track.points[track.points.length - 1]
  if (last === undefined) {
    return null
  }
  return (
    <>
      <Polyline
        positions={line}
        interactive={false}
        pathOptions={{ color: trackColor, weight: 4, opacity: 0.9, dashArray: '8 8' }}
      />
      <CircleMarker
        center={[last.lat, last.lon]}
        radius={7}
        pathOptions={{ color: colors.surface, weight: 2, fillColor: trackColor, fillOpacity: 1 }}
      >
        <Tooltip>Ostatni punkt: {formatDateTime(last.recordedAt)}</Tooltip>
      </CircleMarker>
      <FitBounds points={line} fitKey={`track-${track.orderId}`} />
    </>
  )
}

export default TrackLayer
