import Typography from '@mui/material/Typography'
import { formatCoordinates, formatDateTime } from '@/shared/lib/format.ts'
import { locationSourceLabels } from '../model/panelLabels.ts'
import type { MyDriver } from '../model/types.ts'

interface MyLocationValueProps {
  driver: MyDriver
}

function MyLocationValue({ driver }: MyLocationValueProps) {
  if (driver.currentLat === null || driver.currentLon === null) {
    return (
      <Typography variant="inherit" component="span" color="text.secondary">
        nieznane
      </Typography>
    )
  }
  return (
    <>
      <Typography variant="inherit" component="span" sx={{ display: 'block' }}>
        {formatCoordinates(driver.currentLat, driver.currentLon)}
      </Typography>
      <Typography variant="body2" component="span" color="text.secondary" sx={{ display: 'block' }}>
        {driver.locationSource !== null && locationSourceLabels[driver.locationSource]}
        {driver.locationUpdatedAt !== null && `, ${formatDateTime(driver.locationUpdatedAt)}`}
      </Typography>
    </>
  )
}

export default MyLocationValue
