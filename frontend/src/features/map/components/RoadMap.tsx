import { useRef, type ReactNode } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer } from 'react-leaflet'
import Box from '@mui/material/Box'
import { useFullscreen } from '@/shared/hooks/useFullscreen.ts'
import { colors, radius, shadows } from '@/shared/styles/tokens.ts'
import type { LatLon } from '../model/types.ts'
import FullscreenButton from './FullscreenButton.tsx'
import MapResizeWatcher from './MapResizeWatcher.tsx'
import PolandBorderLayer from './PolandBorderLayer.tsx'

interface RoadMapProps {
  children: ReactNode
}

const POLAND_CENTER: LatLon = [52.0, 19.4]
const POLAND_ZOOM = 6

function RoadMap({ children }: RoadMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle } = useFullscreen(containerRef)

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        height: { xs: 440, lg: 'calc(100vh - 220px)' },
        minHeight: 440,
        border: `1px solid ${colors.border}`,
        borderRadius: `${radius.card}px`,
        boxShadow: shadows.base,
        overflow: 'hidden',
        '&:fullscreen': { height: '100vh', border: 0, borderRadius: 0 },
      }}
    >
      <MapContainer center={POLAND_CENTER} zoom={POLAND_ZOOM} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <PolandBorderLayer />
        {children}
        <MapResizeWatcher isFullscreen={isFullscreen} />
      </MapContainer>
      <FullscreenButton isFullscreen={isFullscreen} onToggle={toggle} />
    </Box>
  )
}

export default RoadMap
