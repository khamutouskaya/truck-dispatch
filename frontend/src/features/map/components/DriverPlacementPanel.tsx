import { useState } from 'react'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { formatCoordinates } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { updateDriverLocation } from '../api/mapApi.ts'
import { emptyPlacement, placementChoices, type Placement } from '../model/driverPlacement.ts'
import { driverStatusLabels } from '../model/mapLabels.ts'
import type { MapDriver } from '../model/types.ts'

interface DriverPlacementPanelProps {
  drivers: MapDriver[]
  placement: Placement
  onPlacementChange: (placement: Placement) => void
  onSaved: () => void
}

function DriverPlacementPanel({ drivers, placement, onPlacementChange, onSaved }: DriverPlacementPanelProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [savedName, setSavedName] = useState<string | null>(null)
  const choices = placementChoices(drivers)
  const selected = drivers.find((d) => d.id === placement.driverId)

  async function handleSave() {
    if (selected === undefined || placement.point === null) {
      return
    }
    setBusy(true)
    setError(null)
    try {
      await updateDriverLocation(selected.id, placement.point)
      setSavedName(`${selected.firstName} ${selected.lastName}`)
      onPlacementChange(emptyPlacement)
      onSaved()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  function handleCancel() {
    setError(null)
    onPlacementChange(emptyPlacement)
  }

  return (
    <Stack spacing={`${space.lg}px`}>
      <TextField
        select
        label="Kierowca"
        value={placement.driverId === null ? '' : String(placement.driverId)}
        onChange={(e) => {
          setSavedName(null)
          setError(null)
          onPlacementChange({ driverId: Number(e.target.value), point: null })
        }}
        disabled={busy}
      >
        {choices.map(({ driver, disabled }) => (
          <MenuItem key={driver.id} value={String(driver.id)} disabled={disabled}>
            {driver.firstName} {driver.lastName}
            {disabled && ` — ${driverStatusLabels[driver.status].toLowerCase()}, prowadzi go symulator`}
          </MenuItem>
        ))}
      </TextField>

      {selected !== undefined && (
        <Typography variant="body2" color="text.secondary">
          {placement.point === null
            ? 'Kliknij na mapie miejsce, w którym jest kierowca.'
            : `Wybrany punkt: ${formatCoordinates(placement.point[0], placement.point[1])}. Możesz kliknąć jeszcze raz, żeby go zmienić.`}
        </Typography>
      )}

      {error !== null && <ErrorAlert error={error} />}
      {savedName !== null && (
        <Typography variant="body2" color="text.secondary">
          Zapisano położenie: {savedName}.
        </Typography>
      )}

      {selected !== undefined && (
        <Stack direction="row" spacing={`${space.md}px`}>
          <Button variant="contained" onClick={handleSave} disabled={busy || placement.point === null}>
            {busy ? 'Zapisywanie…' : 'Zapisz położenie'}
          </Button>
          <Button variant="outlined" onClick={handleCancel} disabled={busy}>
            Anuluj
          </Button>
        </Stack>
      )}
    </Stack>
  )
}

export default DriverPlacementPanel
