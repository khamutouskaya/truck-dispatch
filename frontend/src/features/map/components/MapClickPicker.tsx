import { useEffect } from 'react'
import { useMap, useMapEvents } from 'react-leaflet'
import type { LatLon } from '../model/types.ts'

interface MapClickPickerProps {
  active: boolean
  onPick: (point: LatLon) => void
}

function MapClickPicker({ active, onPick }: MapClickPickerProps) {
  const map = useMap()
  useMapEvents({
    click(event) {
      if (active) {
        onPick([event.latlng.lat, event.latlng.lng])
      }
    },
  })
  useEffect(() => {
    const container = map.getContainer()
    container.style.cursor = active ? 'crosshair' : ''
    return () => {
      container.style.cursor = ''
    }
  }, [map, active])
  return null
}

export default MapClickPicker
