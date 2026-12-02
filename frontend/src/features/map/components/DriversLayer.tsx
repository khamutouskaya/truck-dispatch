import { CircleMarker, Tooltip } from 'react-leaflet'
import { formatDateTime } from '@/shared/lib/format.ts'
import { colors, statusTones } from '@/shared/styles/tokens.ts'
import type { DriverPosition } from '../model/driverPositions.ts'
import { driverStatusLabels, driverStatusTones, highlightedDriverColor } from '../model/mapLabels.ts'

interface DriversLayerProps {
  positions: DriverPosition[]
  highlightedDriverId: number | null
}

function DriversLayer({ positions, highlightedDriverId }: DriversLayerProps) {
  const ordered = [...positions].sort(
    (a, b) => Number(a.driver.id === highlightedDriverId) - Number(b.driver.id === highlightedDriverId),
  )
  return ordered.map(({ driver, position, vehicleRegistration }) => {
    const highlighted = driver.id === highlightedDriverId
    return (
      <CircleMarker
        key={`${driver.id}-${highlighted}`}
        center={position}
        radius={highlighted ? 13 : 8}
        pathOptions={{
          color: colors.surface,
          weight: highlighted ? 3 : 2,
          fillColor: highlighted ? highlightedDriverColor : statusTones[driverStatusTones[driver.status]].text,
          fillOpacity: 1,
        }}
      >
        <Tooltip permanent={highlighted} direction="top" offset={highlighted ? [0, -12] : [0, 0]}>
          <strong>
            {driver.firstName} {driver.lastName}
          </strong>
          {vehicleRegistration !== null && ` · ${vehicleRegistration}`}
          <br />
          {driverStatusLabels[driver.status]}
          {driver.locationUpdatedAt !== null && (
            <>
              <br />
              położenie z {formatDateTime(driver.locationUpdatedAt)}
            </>
          )}
        </Tooltip>
      </CircleMarker>
    )
  })
}

export default DriversLayer
