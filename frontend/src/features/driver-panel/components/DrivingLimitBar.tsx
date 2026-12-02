import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatMinutes } from '@/shared/lib/format.ts'
import { colors, radius, space, statusTones } from '@/shared/styles/tokens.ts'
import type { DrivingLimitRow } from '../model/drivingLimits.ts'

interface DrivingLimitBarProps {
  row: DrivingLimitRow
}

function DrivingLimitBar({ row }: DrivingLimitBarProps) {
  const color = statusTones[row.tone].text
  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: `${space.md}px`, flexWrap: 'wrap' }}>
        <Typography sx={{ fontWeight: 500 }}>{row.label}</Typography>
        <Typography sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatMinutes(row.usedMin)} z {formatMinutes(row.limitMin)}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={row.fraction * 100}
        aria-label={row.label}
        sx={{
          my: `${space.sm}px`,
          height: 8,
          borderRadius: `${radius.sm}px`,
          backgroundColor: colors.tableHead,
          '& .MuiLinearProgress-bar': { backgroundColor: color, borderRadius: `${radius.sm}px` },
        }}
      />
      <Typography variant="body2" sx={{ color }}>
        {row.remainingMin === 0 ? 'limit wyczerpany' : `zostało ${formatMinutes(row.remainingMin)}`}
      </Typography>
    </Box>
  )
}

export default DrivingLimitBar
