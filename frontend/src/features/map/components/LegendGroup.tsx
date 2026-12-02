import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { colors, space } from '@/shared/styles/tokens.ts'

interface LegendGroupProps {
  title: string
  children: ReactNode
}

function LegendGroup({ title, children }: LegendGroupProps) {
  return (
    <Stack spacing={`${space.xs}px`}>
      <Typography variant="body2" sx={{ color: colors.textSecondary, fontWeight: 600 }}>
        {title}
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: `${space.lg}px`, rowGap: `${space.xs}px` }}>
        {children}
      </Stack>
    </Stack>
  )
}

export default LegendGroup
