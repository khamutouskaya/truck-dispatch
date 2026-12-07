import Stack from '@mui/material/Stack'
import { space, statusTones } from '@/shared/styles/tokens.ts'
import {
  delayColor,
  fastRoadColor,
  otherRoadColor,
  delayLevelLabels,
  driverStatusLabels,
  driverStatusTones,
  highlightedDriverColor,
  routeColor,
  trackColor,
  type DelayLevel,
} from '../model/mapLabels.ts'
import type { DriverStatus } from '../model/types.ts'
import LegendGroup from './LegendGroup.tsx'
import LegendItem from './LegendItem.tsx'

interface MapLegendProps {
  showDrivers: boolean
  showLines: boolean
}

const delayLevels: DelayLevel[] = ['slow', 'jam']
const driverStatuses: DriverStatus[] = ['AVAILABLE', 'ON_ROUTE', 'RESTING', 'OFF_DUTY']

function MapLegend({ showDrivers, showLines }: MapLegendProps) {
  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: `${space.xxl}px`, rowGap: `${space.lg}px` }}>
      <LegendGroup title="Drogi">
        <LegendItem color={fastRoadColor} label="autostrady i drogi ekspresowe" shape="line" />
        <LegendItem color={otherRoadColor} label="drogi krajowe i wojewódzkie" shape="line" />
        {delayLevels.map((level) => (
          <LegendItem key={level} color={delayColor(level)} label={delayLevelLabels[level]} shape="line" />
        ))}
      </LegendGroup>
      {showDrivers && (
        <LegendGroup title="Kierowcy">
          {driverStatuses.map((status) => (
            <LegendItem
              key={status}
              color={statusTones[driverStatusTones[status]].text}
              label={driverStatusLabels[status]}
              shape="dot"
            />
          ))}
          <LegendItem color={highlightedDriverColor} label="kierowca wybranego zlecenia" shape="dot" />
        </LegendGroup>
      )}
      {showLines && (
        <LegendGroup title="Linie">
          <LegendItem color={routeColor} label="wyznaczona / planowana trasa" shape="line" />
          <LegendItem color={trackColor} label="ślad GPS zlecenia" shape="dashed" />
        </LegendGroup>
      )}
    </Stack>
  )
}

export default MapLegend
