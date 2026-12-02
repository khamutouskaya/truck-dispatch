import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import FilterBar from '@/shared/components/FilterBar.tsx'
import FilterField from '@/shared/components/FilterField.tsx'
import type { DriverFilter } from '../model/driverFilter.ts'
import { driverStatuses, driverStatusLabels } from '../model/driverLabels.ts'
import type { DriverStatus } from '../model/types.ts'

interface DriversFilterBarProps {
  filter: DriverFilter
  onChange: (filter: DriverFilter) => void
}

function DriversFilterBar({ filter, onChange }: DriversFilterBarProps) {
  return (
    <FilterBar>
      <FilterField label="Status" htmlFor="drivers-filter-status">
        <TextField
          select
          id="drivers-filter-status"
          value={filter.status}
          onChange={(e) =>
            onChange({ ...filter, status: e.target.value as DriverStatus | 'ALL' })
          }
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="ALL">Wszystkie</MenuItem>
          {driverStatuses.map((status) => (
            <MenuItem key={status} value={status}>
              {driverStatusLabels[status]}
            </MenuItem>
          ))}
        </TextField>
      </FilterField>

      <FilterField label="Szukaj" htmlFor="drivers-filter-search" grow>
        <TextField
          id="drivers-filter-search"
          type="search"
          value={filter.search}
          onChange={(e) => onChange({ ...filter, search: e.target.value })}
          placeholder="Imię, nazwisko lub telefon"
          fullWidth
        />
      </FilterField>
    </FilterBar>
  )
}

export default DriversFilterBar
