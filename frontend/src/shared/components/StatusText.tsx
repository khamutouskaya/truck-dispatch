import type { ReactNode } from 'react'
import Typography from '@mui/material/Typography'
import { statusTones, type StatusTone } from '../styles/tokens.ts'

interface StatusTextProps {
  tone: StatusTone
  children: ReactNode
}

function StatusText({ tone, children }: StatusTextProps) {
  return (
    <Typography
      component="span"
      variant="inherit"
      sx={{ color: statusTones[tone].text, fontWeight: 500 }}
    >
      {children}
    </Typography>
  )
}

export default StatusText
