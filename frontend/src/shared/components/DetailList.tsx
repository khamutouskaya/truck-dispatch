import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { space } from '../styles/tokens.ts'

export interface DetailItem {
  label: string
  value: ReactNode
}

interface DetailListProps {
  items: DetailItem[]
  minColumnPx?: number
  columns?: number
  columnGapPx?: number
}

function DetailList({ items, minColumnPx = 200, columns, columnGapPx = space.xl }: DetailListProps) {
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns:
          columns === undefined ? `repeat(auto-fill, minmax(${minColumnPx}px, 1fr))` : `repeat(${columns}, 1fr)`,
        gap: `${space.lg}px ${columnGapPx}px`,
      }}
    >
      {items.map((item) => (
        <Box key={item.label}>
          <Typography component="dt" color="text.primary" sx={{ fontSize: '1rem', fontWeight: 700 }}>
            {item.label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontSize: '1rem' }}>
            {item.value}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}

export default DetailList
