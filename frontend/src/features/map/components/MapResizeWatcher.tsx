import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

interface MapResizeWatcherProps {
  isFullscreen: boolean
}

function MapResizeWatcher({ isFullscreen }: MapResizeWatcherProps) {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
  }, [map, isFullscreen])
  return null
}

export default MapResizeWatcher
