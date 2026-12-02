import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import { colors, layout, radius, shadows, space } from '../styles/tokens.ts'

interface FilterBarProps {
  children: ReactNode
}

function FilterBar({ children }: FilterBarProps) {
  return (
    <Box
      role="search"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: `${layout.filterGapPx}px`,
        padding: `${space.lg}px 20px`,
        backgroundColor: colors.surfacePanel,
        border: `1px solid ${colors.border}`,
        borderRadius: `${radius.card}px`,
        boxShadow: shadows.base,
      }}
    >
      {children}
    </Box>
  )
}

export default FilterBar
