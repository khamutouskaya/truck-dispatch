import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { fieldErrors } from '@/shared/api/problemDetail.ts'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { useApi } from '@/shared/hooks/useApi.ts'
import { space } from '@/shared/styles/tokens.ts'
import { createVehicle, getDriverOptions, updateVehicle } from '../api/vehiclesApi.ts'
import { driverChoices } from '../model/driverChoices.ts'
import {
  emptyVehicleForm,
  formToVehicleRequest,
  validateVehicleForm,
  vehicleToForm,
  type VehicleFormErrors,
  type VehicleFormValues,
} from '../model/vehicleForm.ts'
import { vehicleTypeLabels, vehicleTypes } from '../model/vehicleLabels.ts'
import type { Vehicle } from '../model/types.ts'

interface VehicleFormDialogProps {
  vehicle: Vehicle | null
  vehicles: Vehicle[]
  onClose: () => void
  onSaved: () => void
}

function numberSlots(unitText: string, inputMode: 'numeric' | 'decimal') {
  return {
    input: { endAdornment: <InputAdornment position="end">{unitText}</InputAdornment> },
    htmlInput: { inputMode },
  }
}

const grid = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
  gap: `${space.lg}px`,
}

const dateSlots = { inputLabel: { shrink: true } }

function VehicleFormDialog({ vehicle, vehicles, onClose, onSaved }: VehicleFormDialogProps) {
  const drivers = useApi(getDriverOptions)
  const [values, setValues] = useState<VehicleFormValues>(
    vehicle === null ? emptyVehicleForm : vehicleToForm(vehicle),
  )
  const [errors, setErrors] = useState<VehicleFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  const choices =
    drivers.data === null ? [] : driverChoices(drivers.data, vehicles, vehicle?.id ?? null)

  function setField(field: keyof VehicleFormValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  function fieldProps(field: keyof VehicleFormValues) {
    return {
      value: values[field],
      onChange: (e: { target: { value: string } }) => setField(field, e.target.value),
      error: errors[field] !== undefined,
      helperText: errors[field],
      disabled: saving,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateVehicleForm(values)
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSaving(true)
    try {
      const request = formToVehicleRequest(values)
      if (vehicle === null) {
        await createVehicle(request)
      } else {
        await updateVehicle(vehicle.id, request)
      }
      onSaved()
    } catch (e) {
      setErrors(fieldErrors(e))
      setServerError(e)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth={vehicle === null ? 'sm' : 'md'}>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{vehicle === null ? 'Nowy pojazd' : 'Edycja pojazdu'}</DialogTitle>
        <DialogContent>
          <Stack spacing={`${space.lg}px`} sx={{ pt: `${space.sm}px` }}>
            {serverError !== null && <ErrorAlert error={serverError} />}
            <Box sx={grid}>
              <TextField
                label="Numer rejestracyjny"
                placeholder="WX 12345"
                required
                autoFocus
                {...fieldProps('registrationNumber')}
              />
              <TextField select label="Nadwozie" required {...fieldProps('type')}>
                {vehicleTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {vehicleTypeLabels[type]}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Ładowność"
                required
                slotProps={numberSlots('kg', 'numeric')}
                {...fieldProps('capacityKg')}
              />
              <TextField
                label="Masa własna"
                required
                slotProps={numberSlots('kg', 'numeric')}
                {...fieldProps('emptyWeightKg')}
              />
              <TextField
                label="Objętość"
                required
                slotProps={numberSlots('m³', 'decimal')}
                {...fieldProps('volumeM3')}
              />
              <TextField
                label="Wysokość"
                required
                slotProps={numberSlots('m', 'decimal')}
                {...fieldProps('heightM')}
              />
            </Box>
            {vehicle !== null && (
              <>
                <Typography variant="h3" component="h3">
                  Dokumenty i terminy
                </Typography>
                <Box sx={grid}>
                  <TextField label="VIN" {...fieldProps('vin')} />
                  <TextField label="Rok produkcji" slotProps={{ htmlInput: { inputMode: 'numeric' } }} {...fieldProps('productionYear')} />
                  <TextField label="Marka" {...fieldProps('brand')} />
                  <TextField label="Model" {...fieldProps('model')} />
                  <TextField label="Przegląd techniczny ważny do" type="date" slotProps={dateSlots} {...fieldProps('inspectionValidUntil')} />
                  <TextField label="Ubezpieczenie OC ważne do" type="date" slotProps={dateSlots} {...fieldProps('insuranceValidUntil')} />
                  <TextField label="Legalizacja tachografu do" type="date" slotProps={dateSlots} {...fieldProps('tachographValidUntil')} />
                </Box>
                <Typography variant="h3" component="h3">
                  Serwis i przebieg
                </Typography>
                <Box sx={grid}>
                  <TextField label="Przebieg" slotProps={numberSlots('km', 'numeric')} {...fieldProps('mileageKm')} />
                  <TextField label="Następny serwis" type="date" slotProps={dateSlots} {...fieldProps('nextServiceDate')} />
                  <TextField label="Notatki" multiline minRows={3} sx={{ gridColumn: '1 / -1' }} {...fieldProps('notes')} />
                </Box>
              </>
            )}
            {vehicle === null && (
              <TextField
                select
                label="Kierowca"
                {...fieldProps('driverId')}
                disabled={saving || drivers.loading}
                error={errors.driverId !== undefined || drivers.error !== null}
                helperText={
                  errors.driverId ??
                  (drivers.error !== null
                    ? 'Nie udało się wczytać listy kierowców.'
                    : 'Kierowca może mieć tylko jeden pojazd.')
                }
              >
                <MenuItem value="">bez kierowcy</MenuItem>
                {choices.map((choice) => (
                  <MenuItem key={choice.id} value={String(choice.id)} disabled={choice.takenBy !== null}>
                    {choice.takenBy === null ? choice.name : `${choice.name} — ma pojazd ${choice.takenBy}`}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={onClose} disabled={saving}>
            Anuluj
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Zapisywanie…' : 'Zapisz'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default VehicleFormDialog
