import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import type { LatLon } from '../model/types.ts'

interface FitBoundsProps {
  points: LatLon[]
  fitKey: string
}

function FitBounds({ points, fitKey }: FitBoundsProps) {
  const map = useMap()
  const fittedKey = useRef<string | null>(null)
  useEffect(() => {
    if (fittedKey.current !== fitKey && points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] })
      fittedKey.current = fitKey
    }
  }, [map, points, fitKey])
  return null
}

export default FitBounds
