import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { layout } from '../styles/tokens.ts'

interface FilterFieldProps {
  label: string
  htmlFor: string
  grow?: boolean
  children: ReactNode
}

function FilterField({ label, htmlFor, grow = false, children }: FilterFieldProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: `${layout.filterLabelGapPx}px`,
        flexGrow: grow ? 1 : 0,
        minWidth: grow ? 260 : 0,
      }}
    >
      <Typography
        component="label"
        htmlFor={htmlFor}
        sx={{ whiteSpace: 'nowrap', fontWeight: 500 }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  )
}

export default FilterField
