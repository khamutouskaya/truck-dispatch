import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { fieldErrors } from '@/shared/api/problemDetail.ts'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { useApi } from '@/shared/hooks/useApi.ts'
import { toFormNumber } from '@/shared/lib/numbers.ts'
import { space } from '@/shared/styles/tokens.ts'
import { getCities, updateMyLocation } from '../api/driverPanelApi.ts'
import {
  formToLocationRequest,
  locationToForm,
  validateLocation,
  type LocationFormErrors,
  type LocationFormValues,
} from '../model/locationForm.ts'
import type { MyDriver } from '../model/types.ts'

interface LocationDialogProps {
  driver: MyDriver
  onClose: () => void
  onSaved: () => void
}

function LocationDialog({ driver, onClose, onSaved }: LocationDialogProps) {
  const cities = useApi(getCities)
  const [values, setValues] = useState<LocationFormValues>(() => locationToForm(driver))
  const [cityId, setCityId] = useState('')
  const [errors, setErrors] = useState<LocationFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  function handleCityChange(id: string) {
    setCityId(id)
    const city = cities.data?.find((c) => String(c.id) === id)
    if (city !== undefined) {
      setValues({ lat: toFormNumber(city.lat), lon: toFormNumber(city.lon) })
      setErrors({})
    }
  }

  function setField(field: keyof LocationFormValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setCityId('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateLocation(values)
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }
    setSaving(true)
    try {
      await updateMyLocation(formToLocationRequest(values))
      onSaved()
    } catch (e) {
      setErrors(fieldErrors(e))
      setServerError(e)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Zmień położenie</DialogTitle>
        <DialogContent>
          <Stack spacing={`${space.lg}px`} sx={{ pt: `${space.sm}px` }}>
            <TextField
              select
              label="Jestem w mieście"
              value={cityId}
              onChange={(e) => handleCityChange(e.target.value)}
              disabled={saving || cities.data === null}
              helperText="Wstawia współrzędne miasta; można je poprawić poniżej"
            >
              {(cities.data ?? []).map((city) => (
                <MenuItem key={city.id} value={String(city.id)}>
                  {city.name}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: `${space.lg}px` }}>
              <TextField
                label="Szerokość (lat)"
                placeholder="52,2297"
                required
                value={values.lat}
                onChange={(e) => setField('lat', e.target.value)}
                error={errors.lat !== undefined}
                helperText={errors.lat}
                disabled={saving}
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              />
              <TextField
                label="Długość (lon)"
                placeholder="21,0122"
                required
                value={values.lon}
                onChange={(e) => setField('lon', e.target.value)}
                error={errors.lon !== undefined}
                helperText={errors.lon}
                disabled={saving}
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              />
            </Box>
            {cities.error !== null && <ErrorAlert error={cities.error} onRetry={cities.reload} />}
            {serverError !== null && <ErrorAlert error={serverError} />}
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

export default LocationDialog
