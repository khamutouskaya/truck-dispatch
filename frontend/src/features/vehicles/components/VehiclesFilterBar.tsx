import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import FilterBar from '@/shared/components/FilterBar.tsx'
import FilterField from '@/shared/components/FilterField.tsx'
import type { VehicleFilter } from '../model/vehicleFilter.ts'
import { vehicleTypeLabels, vehicleTypes } from '../model/vehicleLabels.ts'
import type { VehicleType } from '../model/types.ts'

interface VehiclesFilterBarProps {
  filter: VehicleFilter
  onChange: (filter: VehicleFilter) => void
}

function VehiclesFilterBar({ filter, onChange }: VehiclesFilterBarProps) {
  return (
    <FilterBar>
      <FilterField label="Nadwozie" htmlFor="vehicles-filter-type">
        <TextField
          select
          id="vehicles-filter-type"
          value={filter.type}
          onChange={(e) => onChange({ ...filter, type: e.target.value as VehicleType | 'ALL' })}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="ALL">Wszystkie</MenuItem>
          {vehicleTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {vehicleTypeLabels[type]}
            </MenuItem>
          ))}
        </TextField>
      </FilterField>

      <FilterField label="Szukaj" htmlFor="vehicles-filter-search" grow>
        <TextField
          id="vehicles-filter-search"
          type="search"
          value={filter.search}
          onChange={(e) => onChange({ ...filter, search: e.target.value })}
          placeholder="Numer rejestracyjny lub kierowca"
          fullWidth
        />
      </FilterField>
    </FilterBar>
  )
}

export default VehiclesFilterBar
