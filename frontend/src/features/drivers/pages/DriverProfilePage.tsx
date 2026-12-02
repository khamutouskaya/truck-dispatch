import { useCallback, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { paths } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getDriver, getDriverOrders, getVehicles } from '../api/driversApi.ts'
import DriverOrdersTable from '../components/DriverOrdersTable.tsx'
import DriverPersonalCards from '../components/DriverPersonalCards.tsx'
import DriverProfileFormDialog from '../components/DriverProfileFormDialog.tsx'
import DriverStatusCard from '../components/DriverStatusCard.tsx'
import DriverStatusLabel from '../components/DriverStatusLabel.tsx'
import DriverVehicleCard from '../components/DriverVehicleCard.tsx'
import { driverFullName } from '../model/driverLabels.ts'

function DriverProfilePage() {
  const driverId = Number(useParams().driverId)
  const fetchDriver = useCallback(() => getDriver(driverId), [driverId])
  const fetchOrders = useCallback(() => getDriverOrders(driverId), [driverId])
  const driver = useApi(fetchDriver)
  const vehicles = useApi(getVehicles)
  const orders = useApi(fetchOrders)
  const [editing, setEditing] = useState(false)

  const backButton = (
    <Button
      variant="outlined"
      component={RouterLink}
      to={paths.drivers}
      startIcon={<ArrowBackOutlinedIcon />}
      sx={{ alignSelf: 'flex-start' }}
    >
      Wróć do listy
    </Button>
  )

  if (driver.error !== null) {
    return (
      <Stack spacing={`${layout.blockGapPx}px`}>
        {backButton}
        <ErrorAlert error={driver.error} onRetry={driver.reload} />
      </Stack>
    )
  }
  if (driver.data === null) {
    return <LoadingState />
  }

  const current = driver.data

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      {backButton}
      <PageHeader
        title={driverFullName(current)}
        summary={<DriverStatusLabel status={current.status} />}
        action={
          <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={() => setEditing(true)}>
            Edytuj dane
          </Button>
        }
      />

      <DriverStatusCard driver={current} onChanged={driver.reload} />

      {vehicles.error !== null && <ErrorAlert error={vehicles.error} onRetry={vehicles.reload} />}
      {vehicles.data !== null && (
        <DriverVehicleCard
          driver={current}
          vehicles={vehicles.data}
          onChanged={vehicles.reload}
        />
      )}

      <DriverPersonalCards driver={current} />

      <SectionCard title="Zlecenia kierowcy">
        {orders.error !== null && <ErrorAlert error={orders.error} onRetry={orders.reload} />}
        {orders.data === null ? orders.loading && <LoadingState /> : <DriverOrdersTable orders={orders.data} />}
      </SectionCard>

      {editing && (
        <DriverProfileFormDialog
          driver={current}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            driver.reload()
          }}
        />
      )}
    </Stack>
  )
}

export default DriverProfilePage
