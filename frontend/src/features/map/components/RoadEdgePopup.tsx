import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { roadTypeLabels, terrainLabels } from '../model/mapLabels.ts'
import type { RoadEdge } from '../model/types.ts'

interface RoadEdgePopupProps {
  forward: RoadEdge
  backward: RoadEdge | null
  onCloseRoad?: () => void
}

function limit(value: number | null, unit: string): string {
  return value === null ? 'brak' : `${formatDecimal(value, 1)} ${unit}`
}

function directionFactor(edge: RoadEdge): string {
  return `${edge.fromNodeName} → ${edge.toNodeName}: ${formatDecimal(edge.delayFactor, 2)}`
}

function RoadEdgePopup({ forward, backward, onCloseRoad }: RoadEdgePopupProps) {
  const rows: [string, string][] = [
    ['Typ drogi', roadTypeLabels[forward.roadType]],
    ['Teren', terrainLabels[forward.terrain]],
    ['Długość', `${formatDecimal(forward.distanceKm, 1)} km`],
    ['Podjazdy / zjazdy', `+${Math.round(forward.ascentM)} m / −${Math.round(forward.descentM)} m`],
    ['Płatna', forward.toll ? 'tak' : 'nie'],
    ['Maks. masa', limit(forward.maxWeightT, 't')],
    ['Maks. wysokość', limit(forward.maxHeightM, 'm')],
    ['Czas bazowy (pusty)', formatMinutes(Math.round(forward.baseTimeEmptyMin))],
    ['Czas bazowy (z ładunkiem)', formatMinutes(Math.round(forward.baseTimeLoadedMin))],
  ]
  return (
    <Box sx={{ minWidth: 240 }}>
      <Typography variant="h6" component="div" sx={{ fontWeight: 700, lineHeight: 1.3, mb: `${space.sm}px` }}>
        {forward.fromNodeName} – {forward.toNodeName}
      </Typography>
      {rows.map(([label, value]) => (
        <Typography key={label} variant="body2" component="div">
          <Box component="span" sx={{ fontWeight: 700 }}>
            {label}:
          </Box>{' '}
          {value}
        </Typography>
      ))}
      <Typography variant="body2" component="div" sx={{ fontWeight: 700, mt: `${space.sm}px` }}>
        delayFactor
      </Typography>
      <Typography variant="body2" component="div">
        {directionFactor(forward)}
      </Typography>
      {backward !== null && (
        <Typography variant="body2" component="div">
          {directionFactor(backward)}
        </Typography>
      )}
      {onCloseRoad !== undefined && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: `${space.md}px` }}>
          <Button size="small" variant="outlined" onClick={onCloseRoad}>
            Zamknij odcinek
          </Button>
        </Box>
      )}
    </Box>
  )
}

export default RoadEdgePopup
