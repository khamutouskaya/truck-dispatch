import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { driverDetailsPath } from '@/shared/config/paths.ts'
import { space } from '@/shared/styles/tokens.ts'
import { updateVehicle } from '../api/vehiclesApi.ts'
import { driverChoices } from '../model/driverChoices.ts'
import { formToVehicleRequest, vehicleToForm } from '../model/vehicleForm.ts'
import type { DriverOption, Vehicle } from '../model/types.ts'

interface VehicleDriverCardProps {
  vehicle: Vehicle
  vehicles: Vehicle[]
  drivers: DriverOption[]
  onChanged: () => void
}

function VehicleDriverCard({ vehicle, vehicles, drivers, onChanged }: VehicleDriverCardProps) {
  const free = driverChoices(drivers, vehicles, vehicle.id).filter(
    (choice) => choice.takenBy === null && choice.id !== vehicle.driverId,
  )
  const [selectedId, setSelectedId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function setDriver(driverId: string) {
    setSaving(true)
    setError(null)
    try {
      await updateVehicle(vehicle.id, formToVehicleRequest({ ...vehicleToForm(vehicle), driverId }))
      setSelectedId('')
      onChanged()
    } catch (e) {
      setError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SectionCard title="Kierowca">
      <Stack spacing={`${space.lg}px`}>
        {error !== null && <ErrorAlert error={error} />}
        {vehicle.driverId === null ? (
          <Typography color="text.secondary">Pojazd nie ma przypisanego kierowcy.</Typography>
        ) : (
          <Typography sx={{ fontSize: '1rem' }}>
            <Link component={RouterLink} to={driverDetailsPath(vehicle.driverId)} sx={{ fontWeight: 700 }}>
              {vehicle.driverName}
            </Link>{' '}
            — kliknij, aby otworzyć profil kierowcy
          </Typography>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: `${space.md}px`, alignItems: { sm: 'center' } }}>
          <TextField
            select
            label={vehicle.driverId === null ? 'Przypisz kierowcę' : 'Zmień kierowcę'}
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={saving || free.length === 0}
            helperText={free.length === 0 ? 'Wszyscy kierowcy mają już pojazdy.' : 'Tylko kierowcy bez pojazdu.'}
            sx={{ minWidth: 260 }}
          >
            {free.map((choice) => (
              <MenuItem key={choice.id} value={String(choice.id)}>
                {choice.name}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" disabled={saving || selectedId === ''} onClick={() => setDriver(selectedId)}>
            Przypisz
          </Button>
          {vehicle.driverId !== null && (
            <Button variant="outlined" color="error" disabled={saving} onClick={() => setDriver('')}>
              Odłącz kierowcę
            </Button>
          )}
        </Stack>
      </Stack>
    </SectionCard>
  )
}

export default VehicleDriverCard
