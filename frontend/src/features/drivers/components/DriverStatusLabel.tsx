import StatusText from '@/shared/components/StatusText.tsx'
import { driverStatusLabels, driverStatusTones } from '../model/driverLabels.ts'
import type { DriverStatus } from '../model/types.ts'

interface DriverStatusLabelProps {
  status: DriverStatus
}

function DriverStatusLabel({ status }: DriverStatusLabelProps) {
  return <StatusText tone={driverStatusTones[status]}>{driverStatusLabels[status]}</StatusText>
}

export default DriverStatusLabel
