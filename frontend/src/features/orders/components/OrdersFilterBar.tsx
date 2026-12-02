import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import FilterBar from '@/shared/components/FilterBar.tsx'
import FilterField from '@/shared/components/FilterField.tsx'
import type { OrderFilter } from '../model/orderFilter.ts'
import {
  orderStatuses,
  orderStatusLabels,
  vehicleTypeLabels,
  vehicleTypes,
} from '../model/orderLabels.ts'
import type { OrderStatus, RoadNode, VehicleType } from '../model/types.ts'

interface OrdersFilterBarProps {
  filter: OrderFilter
  nodes: RoadNode[]
  onChange: (filter: OrderFilter) => void
}

function toNodeFilter(value: string): number | 'ALL' {
  return value === 'ALL' ? 'ALL' : Number(value)
}

function OrdersFilterBar({ filter, nodes, onChange }: OrdersFilterBarProps) {
  const nodeItems = [
    <MenuItem key="ALL" value="ALL">
      Wszystkie
    </MenuItem>,
    ...nodes.map((node) => (
      <MenuItem key={node.id} value={String(node.id)}>
        {node.name}
      </MenuItem>
    )),
  ]

  return (
    <FilterBar>
      <FilterField label="Status" htmlFor="orders-filter-status">
        <TextField
          select
          id="orders-filter-status"
          value={filter.status}
          onChange={(e) => onChange({ ...filter, status: e.target.value as OrderStatus | 'ALL' })}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="ALL">Wszystkie</MenuItem>
          {orderStatuses.map((status) => (
            <MenuItem key={status} value={status}>
              {orderStatusLabels[status]}
            </MenuItem>
          ))}
        </TextField>
      </FilterField>

      <FilterField label="Nadwozie" htmlFor="orders-filter-type">
        <TextField
          select
          id="orders-filter-type"
          value={filter.vehicleType}
          onChange={(e) =>
            onChange({ ...filter, vehicleType: e.target.value as VehicleType | 'ALL' })
          }
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="ALL">Wszystkie</MenuItem>
          {vehicleTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {vehicleTypeLabels[type]}
            </MenuItem>
          ))}
        </TextField>
      </FilterField>

      <FilterField label="Załadunek" htmlFor="orders-filter-loading">
        <TextField
          select
          id="orders-filter-loading"
          value={String(filter.loadingNodeId)}
          onChange={(e) => onChange({ ...filter, loadingNodeId: toNodeFilter(e.target.value) })}
          sx={{ minWidth: 160 }}
        >
          {nodeItems}
        </TextField>
      </FilterField>

      <FilterField label="Rozładunek" htmlFor="orders-filter-unloading">
        <TextField
          select
          id="orders-filter-unloading"
          value={String(filter.unloadingNodeId)}
          onChange={(e) => onChange({ ...filter, unloadingNodeId: toNodeFilter(e.target.value) })}
          sx={{ minWidth: 160 }}
        >
          {nodeItems}
        </TextField>
      </FilterField>

      <FilterField label="Szukaj" htmlFor="orders-filter-search" grow>
        <TextField
          id="orders-filter-search"
          type="search"
          value={filter.search}
          onChange={(e) => onChange({ ...filter, search: e.target.value })}
          placeholder="Nr, kierowca, pojazd lub miasto"
          fullWidth
        />
      </FilterField>
    </FilterBar>
  )
}

export default OrdersFilterBar
