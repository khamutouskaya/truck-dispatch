import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { driverStatuses } from '../model/driverLabels.ts'
import type { DriverStatus } from '../model/types.ts'
import DriverStatusLabel from './DriverStatusLabel.tsx'

interface DriverStatusSelectProps {
  value: DriverStatus
  disabled: boolean
  onChange: (status: DriverStatus) => void
}

function DriverStatusSelect({ value, disabled, onChange }: DriverStatusSelectProps) {
  return (
    <TextField
      select
      label="Status"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as DriverStatus)}
      slotProps={{
        select: { renderValue: (selected) => <DriverStatusLabel status={selected as DriverStatus} /> },
      }}
    >
      {driverStatuses.map((status) => (
        <MenuItem key={status} value={status}>
          <DriverStatusLabel status={status} />
        </MenuItem>
      ))}
    </TextField>
  )
}

export default DriverStatusSelect
