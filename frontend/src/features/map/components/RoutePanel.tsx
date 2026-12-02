import { useState } from 'react'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SearchSelect from '@/shared/components/SearchSelect.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { compareRoutes } from '../api/mapApi.ts'
import { emptyRouteForm, toRouteQuery, type RouteFormValues } from '../model/routeForm.ts'
import type { MapVehicle, RoadNode, RouteResponse } from '../model/types.ts'
import RouteComparisonTable from './RouteComparisonTable.tsx'

interface RoutePanelProps {
  nodes: RoadNode[]
  vehicles: MapVehicle[]
  routes: RouteResponse[] | null
  onRoutesChange: (routes: RouteResponse[] | null) => void
}

function RoutePanel({ nodes, vehicles, routes, onRoutesChange }: RoutePanelProps) {
  const [values, setValues] = useState<RouteFormValues>(emptyRouteForm)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const query = toRouteQuery(values)

  function change(patch: Partial<RouteFormValues>) {
    setValues({ ...values, ...patch })
  }

  async function handleSearch() {
    if (query === null) {
      return
    }
    setBusy(true)
    setError(null)
    try {
      onRoutesChange(await compareRoutes(query))
    } catch (e) {
      setError(e)
      onRoutesChange(null)
    } finally {
      setBusy(false)
    }
  }

  function handleClear() {
    setValues(emptyRouteForm)
    setError(null)
    onRoutesChange(null)
  }

  return (
    <Stack spacing={`${space.lg}px`}>
      <SearchSelect
        label="Skąd"
        placeholder="Zacznij pisać nazwę miasta"
        noOptionsText="Brak takiego punktu"
        options={nodes}
        value={values.fromNodeId}
        onChange={(fromNodeId) => change({ fromNodeId })}
      />
      <SearchSelect
        label="Dokąd"
        placeholder="Zacznij pisać nazwę miasta"
        noOptionsText="Brak takiego punktu"
        options={nodes}
        value={values.toNodeId}
        onChange={(toNodeId) => change({ toNodeId })}
        error={values.fromNodeId !== '' && values.fromNodeId === values.toNodeId}
        helperText={
          values.fromNodeId !== '' && values.fromNodeId === values.toNodeId
            ? 'Cel musi być inny niż start'
            : undefined
        }
      />
      <TextField
        select
        label="Pojazd"
        value={values.vehicleId}
        onChange={(e) => change({ vehicleId: e.target.value })}
      >
        {vehicles.map((vehicle) => (
          <MenuItem key={vehicle.id} value={String(vehicle.id)}>
            {vehicle.registrationNumber}
          </MenuItem>
        ))}
      </TextField>
      <FormControlLabel
        control={<Switch checked={values.loaded} onChange={(e) => change({ loaded: e.target.checked })} />}
        label={values.loaded ? 'Z pełnym ładunkiem' : 'Pusty'}
      />
      <Stack direction="row" spacing={`${space.md}px`}>
        <Button variant="contained" onClick={handleSearch} disabled={query === null || busy}>
          {busy ? 'Szukanie…' : 'Wyznacz trasę'}
        </Button>
        {(routes !== null || error !== null) && (
          <Button variant="outlined" onClick={handleClear}>
            Wyczyść
          </Button>
        )}
      </Stack>

      {error !== null && <ErrorAlert error={error} />}
      {routes !== null && (
        <>
          <RouteComparisonTable routes={routes} />
          <Typography variant="body2" color="text.secondary">
            {routes[0].nodes.map((node) => node.name).join(' → ')}
          </Typography>
        </>
      )}
    </Stack>
  )
}

export default RoutePanel
