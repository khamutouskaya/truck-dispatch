import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { drivingLimitRows, extensionsLeft } from '../model/drivingLimits.ts'
import type { MyDriver } from '../model/types.ts'
import DrivingLimitBar from './DrivingLimitBar.tsx'

interface DrivingTimeCardProps {
  driver: MyDriver
}

function DrivingTimeCard({ driver }: DrivingTimeCardProps) {
  return (
    <SectionCard title="Czas jazdy">
      <Stack spacing={`${space.xl}px`}>
        {drivingLimitRows(driver).map((row) => (
          <DrivingLimitBar key={row.label} row={row} />
        ))}
        <Typography variant="body2">
          Dni przedłużone do 10 h: zostało {extensionsLeft(driver)} z 2 w tym tygodniu.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Po 4 h 30 min jazdy — przerwa 45 min; po 9 h w ciągu dnia — odpoczynek 11 h (dwa razy w tygodniu można jechać
          10 h); w tygodniu najwyżej 56 h, w dwóch kolejnych tygodniach najwyżej 90 h.
        </Typography>
      </Stack>
    </SectionCard>
  )
}

export default DrivingTimeCard
