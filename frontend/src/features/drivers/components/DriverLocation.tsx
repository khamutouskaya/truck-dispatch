import Typography from '@mui/material/Typography'
import { formatCoordinates, formatDateTime } from '@/shared/lib/format.ts'
import { locationSourceLabels } from '../model/driverLabels.ts'
import type { Driver } from '../model/types.ts'

interface DriverLocationProps {
  driver: Driver
}

function DriverLocation({ driver }: DriverLocationProps) {
  if (driver.currentLat === null || driver.currentLon === null) {
    return (
      <Typography variant="inherit" color="text.secondary">
        brak
      </Typography>
    )
  }
  return (
    <>
      <Typography variant="inherit" component="div">
        {formatCoordinates(driver.currentLat, driver.currentLon)}
      </Typography>
      <Typography variant="body2" component="div" color="text.secondary">
        {driver.locationSource !== null && locationSourceLabels[driver.locationSource]}
        {driver.locationUpdatedAt !== null && `, ${formatDateTime(driver.locationUpdatedAt)}`}
      </Typography>
    </>
  )
}

export default DriverLocation
