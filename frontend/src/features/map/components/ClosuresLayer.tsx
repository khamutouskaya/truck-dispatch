import { useMemo } from 'react'
import { Polyline, Tooltip } from 'react-leaflet'
import { formatDateTime } from '@/shared/lib/format.ts'
import { closureColor } from '../model/mapLabels.ts'
import type { RoadClosure, RoadEdge } from '../model/types.ts'

interface ClosuresLayerProps {
  closures: RoadClosure[]
  edges: RoadEdge[]
}

function ClosuresLayer({ closures, edges }: ClosuresLayerProps) {
  const edgesById = useMemo(() => new Map(edges.map((edge) => [edge.id, edge])), [edges])

  return closures
    .filter((closure) => closure.active)
    .map((closure) => {
      const edge = edgesById.get(closure.edgeId)
      if (edge === undefined) {
        return null
      }
      return (
        <Polyline
          key={closure.id}
          positions={edge.geometryLatLon}
          pathOptions={{ color: closureColor, weight: 6, opacity: 0.95, dashArray: '10 8' }}
        >
          <Tooltip sticky>
            <strong>
              {closure.fromNodeName} – {closure.toNodeName}
            </strong>
            <br />
            Zamknięty do {formatDateTime(closure.endAt)}
            {closure.reason !== null && (
              <>
                <br />
                {closure.reason}
              </>
            )}
          </Tooltip>
        </Polyline>
      )
    })
}

export default ClosuresLayer
