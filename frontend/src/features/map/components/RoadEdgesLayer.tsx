import { Fragment, useMemo } from 'react'
import { Polyline, Popup, Tooltip } from 'react-leaflet'
import { delayColor, delayLevel, roadTypeLabels, roadTypeWeights } from '../model/mapLabels.ts'
import { toRoadSegments } from '../model/roadSegments.ts'
import type { RoadEdge } from '../model/types.ts'
import RoadEdgePopup from './RoadEdgePopup.tsx'

const ROAD_CLICK_AREA_PX = 20

interface RoadEdgesLayerProps {
  edges: RoadEdge[]
  dimmed: boolean
  clickable: boolean
}

function RoadEdgesLayer({ edges, dimmed, clickable }: RoadEdgesLayerProps) {
  const segments = useMemo(() => toRoadSegments(edges), [edges])

  return segments.map((segment) => {
    const { forward, backward } = segment
    return (
      <Fragment key={`${segment.key}-${clickable}`}>
        <Polyline
          positions={forward.geometryLatLon}
          interactive={false}
          pathOptions={{
            color: delayColor(delayLevel(segment.delayFactor)),
            weight: roadTypeWeights[forward.roadType],
            opacity: dimmed ? 0.3 : 0.85,
          }}
        />
        <Polyline
          positions={forward.geometryLatLon}
          interactive={clickable}
          pathOptions={{ color: delayColor(delayLevel(segment.delayFactor)), weight: ROAD_CLICK_AREA_PX, opacity: 0 }}
        >
          <Tooltip sticky>
            <strong>
              {forward.fromNodeName} – {forward.toNodeName}
            </strong>
            <br />
            {roadTypeLabels[forward.roadType]} · kliknij, aby zobaczyć szczegóły
          </Tooltip>
          <Popup>
            <RoadEdgePopup forward={forward} backward={backward} />
          </Popup>
        </Polyline>
      </Fragment>
    )
  })
}

export default RoadEdgesLayer
