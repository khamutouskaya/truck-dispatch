import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import StatusText from '@/shared/components/StatusText.tsx'
import { formatQuantity } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { driverStatusLabels, driverStatusTones, vehicleTypeLabels } from '../model/panelLabels.ts'
import type { MyProfile } from '../model/types.ts'
import MyLocationValue from './MyLocationValue.tsx'

interface MyProfileCardProps {
  profile: MyProfile
  hasActiveOrder: boolean
  onChangeLocation: () => void
}

function MyProfileCard({ profile, hasActiveOrder, onChangeLocation }: MyProfileCardProps) {
  const { driver, vehicle } = profile
  return (
    <SectionCard title="Moje dane">
      <Stack spacing={`${space.lg}px`}>
        <DetailList
          items={[
            {
              label: 'Status',
              value: (
                <StatusText tone={driverStatusTones[driver.status]}>
                  {driverStatusLabels[driver.status]}
                </StatusText>
              ),
            },
            { label: 'Telefon', value: driver.phone ?? '—' },
            {
              label: 'Pojazd',
              value:
                vehicle === null
                  ? 'brak przypisanego pojazdu'
                  : `${vehicle.registrationNumber} · ${vehicleTypeLabels[vehicle.type]}`,
            },
            {
              label: 'Ładowność',
              value:
                vehicle === null
                  ? '—'
                  : `${formatQuantity(vehicle.capacityKg, 'kg')}, ${formatQuantity(vehicle.volumeM3, 'm³')}`,
            },
            { label: 'Położenie', value: <MyLocationValue driver={driver} /> },
          ]}
        />
        <Stack direction="row" spacing={`${space.lg}px`} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={onChangeLocation} disabled={hasActiveOrder}>
            Zmień położenie
          </Button>
          {hasActiveOrder && (
            <Typography variant="body2" color="text.secondary">
              W trakcie zlecenia położenie zapisuje się automatycznie.
            </Typography>
          )}
        </Stack>
      </Stack>
    </SectionCard>
  )
}

export default MyProfileCard
