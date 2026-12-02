import { useState } from 'react'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatQuantity } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { assignDriverVehicle } from '../api/driversApi.ts'
import { vehicleTypeLabels } from '../model/driverLabels.ts'
import type { Driver, DriverVehicle } from '../model/types.ts'

interface DriverVehicleCardProps {
  driver: Driver
  vehicles: DriverVehicle[]
  onChanged: () => void
}

function DriverVehicleCard({ driver, vehicles, onChanged }: DriverVehicleCardProps) {
  const current = vehicles.find((vehicle) => vehicle.driverId === driver.id) ?? null
  const free = vehicles.filter((vehicle) => vehicle.driverId === null)
  const [selectedId, setSelectedId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function assign(vehicleId: number | null) {
    setSaving(true)
    setError(null)
    try {
      await assignDriverVehicle(driver.id, vehicleId)
      setSelectedId('')
      onChanged()
    } catch (e) {
      setError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SectionCard title="Pojazd">
      <Stack spacing={`${space.lg}px`}>
        {error !== null && <ErrorAlert error={error} />}
        {current === null ? (
          <Typography color="text.secondary">Kierowca nie ma przypisanego pojazdu.</Typography>
        ) : (
          <DetailList
            items={[
              { label: 'Numer rejestracyjny', value: current.registrationNumber },
              { label: 'Nadwozie', value: vehicleTypeLabels[current.type] },
              { label: 'Ładowność', value: formatQuantity(current.capacityKg, 'kg') },
              { label: 'Objętość', value: formatQuantity(current.volumeM3, 'm³') },
              { label: 'Wysokość', value: formatQuantity(current.heightM, 'm') },
              { label: 'Masa własna', value: formatQuantity(current.emptyWeightKg, 'kg') },
            ]}
          />
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: `${space.md}px`, alignItems: { sm: 'center' } }}>
          <TextField
            select
            label={current === null ? 'Przypisz wolny pojazd' : 'Zmień na wolny pojazd'}
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={saving || free.length === 0}
            helperText={free.length === 0 ? 'Brak wolnych pojazdów.' : undefined}
            sx={{ minWidth: 260 }}
          >
            {free.map((vehicle) => (
              <MenuItem key={vehicle.id} value={String(vehicle.id)}>
                {vehicle.registrationNumber} · {vehicleTypeLabels[vehicle.type]}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" disabled={saving || selectedId === ''} onClick={() => assign(Number(selectedId))}>
            Przypisz
          </Button>
          {current !== null && (
            <Button variant="outlined" color="error" disabled={saving} onClick={() => assign(null)}>
              Odłącz pojazd
            </Button>
          )}
        </Stack>
      </Stack>
    </SectionCard>
  )
}

export default DriverVehicleCard
