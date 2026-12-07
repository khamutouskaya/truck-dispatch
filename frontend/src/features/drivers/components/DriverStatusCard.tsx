import { useState } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import DetailList from '@/shared/components/DetailList.tsx'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatMinutes } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { updateDriverStatus } from '../api/driversApi.ts'
import { drivingLimits, extendedDaysLabel } from '../model/driverProfile.ts'
import type { Driver, DriverStatus } from '../model/types.ts'
import DriverLocation from './DriverLocation.tsx'
import DriverStatusSelect from './DriverStatusSelect.tsx'

interface DriverStatusCardProps {
  driver: Driver
  onChanged: () => void
}

function DriverStatusCard({ driver, onChanged }: DriverStatusCardProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleStatusChange(status: DriverStatus) {
    setSaving(true)
    setError(null)
    try {
      await updateDriverStatus(driver.id, status)
      onChanged()
    } catch (e) {
      setError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SectionCard title="Status i limity 561/2006">
      <Stack spacing={`${space.lg}px`}>
        {error !== null && <ErrorAlert error={error} />}
        <Box sx={{ maxWidth: 280 }}>
          <DriverStatusSelect value={driver.status} disabled={saving} onChange={handleStatusChange} />
        </Box>
        <DetailList
          items={[
            { label: 'Telefon', value: driver.phone ?? '—' },
            { label: 'E-mail', value: driver.email ?? '—' },
            { label: 'Położenie', value: <DriverLocation driver={driver} /> },
            ...drivingLimits(driver).map((limit) => ({
              label: limit.label,
              value: `${formatMinutes(limit.usedMin)} z ${formatMinutes(limit.limitMin)} (zostało ${formatMinutes(limit.remainingMin)})`,
            })),
            { label: 'Dni przedłużone do 10 h w tygodniu', value: extendedDaysLabel(driver) },
          ]}
        />
      </Stack>
    </SectionCard>
  )
}

export default DriverStatusCard
