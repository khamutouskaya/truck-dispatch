import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { paths } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getDriverOptions, getVehicles } from '../api/vehiclesApi.ts'
import VehicleDetailsCards from '../components/VehicleDetailsCards.tsx'
import VehicleDriverCard from '../components/VehicleDriverCard.tsx'
import VehicleFormDialog from '../components/VehicleFormDialog.tsx'
import { vehicleTypeLabels } from '../model/vehicleLabels.ts'

function VehicleProfilePage() {
  const vehicleId = Number(useParams().vehicleId)
  const vehicles = useApi(getVehicles)
  const drivers = useApi(getDriverOptions)
  const [editing, setEditing] = useState(false)

  const backButton = (
    <Button
      variant="outlined"
      component={RouterLink}
      to={paths.vehicles}
      startIcon={<ArrowBackOutlinedIcon />}
      sx={{ alignSelf: 'flex-start' }}
    >
      Wróć do listy
    </Button>
  )

  if (vehicles.error !== null) {
    return (
      <Stack spacing={`${layout.blockGapPx}px`}>
        {backButton}
        <ErrorAlert error={vehicles.error} onRetry={vehicles.reload} />
      </Stack>
    )
  }
  if (vehicles.data === null) {
    return <LoadingState />
  }

  const vehicle = vehicles.data.find((v) => v.id === vehicleId)
  if (vehicle === undefined) {
    return (
      <Stack spacing={`${layout.blockGapPx}px`}>
        {backButton}
        <Alert severity="warning">Nie znaleziono pojazdu.</Alert>
      </Stack>
    )
  }

  const title = [vehicle.brand, vehicle.model].filter(Boolean).join(' ')

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      {backButton}
      <PageHeader
        title={vehicle.registrationNumber}
        summary={title === '' ? vehicleTypeLabels[vehicle.type] : `${title} · ${vehicleTypeLabels[vehicle.type]}`}
        action={
          <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={() => setEditing(true)}>
            Edytuj dane
          </Button>
        }
      />

      {drivers.error !== null && <ErrorAlert error={drivers.error} onRetry={drivers.reload} />}
      {drivers.data !== null && (
        <VehicleDriverCard
          vehicle={vehicle}
          vehicles={vehicles.data}
          drivers={drivers.data}
          onChanged={vehicles.reload}
        />
      )}

      <VehicleDetailsCards vehicle={vehicle} />

      {editing && (
        <VehicleFormDialog
          vehicle={vehicle}
          vehicles={vehicles.data}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            vehicles.reload()
          }}
        />
      )}
    </Stack>
  )
}

export default VehicleProfilePage
