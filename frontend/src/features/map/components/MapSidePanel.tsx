import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import { layout } from '@/shared/styles/tokens.ts'

interface MapSidePanelProps {
  map: ReactNode
  below?: ReactNode
  children?: ReactNode
}

function MapSidePanel({ map, below, children }: MapSidePanelProps) {
  return (
    <Stack
      direction={{ xs: 'column-reverse', lg: 'row' }}
      sx={{ gap: `${layout.blockGapPx}px`, alignItems: { lg: 'flex-start' } }}
    >
      {children !== undefined && (
        <Stack spacing={`${layout.blockGapPx}px`} sx={{ width: { lg: 360 }, flexShrink: 0 }}>
          {children}
        </Stack>
      )}
      <Stack spacing={`${layout.blockGapPx}px`} sx={{ flexGrow: 1, minWidth: 0 }}>
        {map}
        {below}
      </Stack>
    </Stack>
  )
}

export default MapSidePanel
