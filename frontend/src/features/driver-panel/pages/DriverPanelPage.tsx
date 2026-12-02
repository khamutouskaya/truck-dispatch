import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SectionTitle from '@/shared/components/SectionTitle.tsx'
import { useApi } from '@/shared/hooks/useApi.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getMyOrders, getMyProfile } from '../api/driverPanelApi.ts'
import CurrentOrderCard from '../components/CurrentOrderCard.tsx'
import DrivingTimeCard from '../components/DrivingTimeCard.tsx'
import LocationDialog from '../components/LocationDialog.tsx'
import MyOrdersTable from '../components/MyOrdersTable.tsx'
import MyProfileCard from '../components/MyProfileCard.tsx'
import { currentOrder } from '../model/myOrders.ts'

const REFRESH_MS = 10_000

function DriverPanelPage() {
  const profile = useApi(getMyProfile)
  const orders = useApi(getMyOrders)
  useAutoReload(profile.reload, REFRESH_MS)
  useAutoReload(orders.reload, REFRESH_MS)

  const [locationOpen, setLocationOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  const current = orders.data === null ? null : currentOrder(orders.data)

  function handleLocationSaved() {
    setLocationOpen(false)
    setSaved(true)
    profile.reload()
  }

  const title =
    profile.data === null
      ? 'Mój panel'
      : `Dzień dobry, ${profile.data.driver.firstName}`

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader title={title} />

      {profile.error !== null && <ErrorAlert error={profile.error} onRetry={profile.reload} />}
      {orders.error !== null && <ErrorAlert error={orders.error} onRetry={orders.reload} />}
      {saved && (
        <Alert severity="success" onClose={() => setSaved(false)}>
          Położenie zapisane.
        </Alert>
      )}

      {profile.data === null || orders.data === null ? (
        (profile.loading || orders.loading) && <LoadingState />
      ) : (
        <>
          <CurrentOrderCard order={current} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
              gap: `${layout.blockGapPx}px`,
              alignItems: 'start',
            }}
          >
            <MyProfileCard
              profile={profile.data}
              hasActiveOrder={current !== null}
              onChangeLocation={() => {
                setSaved(false)
                setLocationOpen(true)
              }}
            />
            <DrivingTimeCard driver={profile.data.driver} />
          </Box>
          <section>
            <SectionTitle>Moje zlecenia</SectionTitle>
            <MyOrdersTable orders={orders.data} />
          </section>
        </>
      )}

      {locationOpen && profile.data !== null && (
        <LocationDialog
          driver={profile.data.driver}
          onClose={() => setLocationOpen(false)}
          onSaved={handleLocationSaved}
        />
      )}
    </Stack>
  )
}

export default DriverPanelPage
