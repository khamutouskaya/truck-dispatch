import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { colors, radius, shadows, space } from '../styles/tokens.ts'
import SectionTitle from './SectionTitle.tsx'

interface SectionCardProps {
  title: string
  children: ReactNode
  plain?: boolean
}

const frame = {
  border: `1px solid ${colors.border}`,
  borderRadius: `${radius.card}px`,
  boxShadow: shadows.base,
} as const

function SectionCard({ title, children, plain = false }: SectionCardProps) {
  if (plain) {
    return (
      <Paper elevation={0} sx={{ ...frame, p: `${space.xl}px` }}>
        <SectionTitle>{title}</SectionTitle>
        {children}
      </Paper>
    )
  }
  return (
    <Paper elevation={0} sx={{ ...frame, overflow: 'hidden' }}>
      <Box sx={{ px: `${space.xl}px`, py: `${space.md}px`, backgroundColor: colors.secondary }}>
        <Typography variant="subtitle1" component="h2" sx={{ color: colors.onPrimary, fontWeight: 600, fontSize: '1.125rem' }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: `${space.xl}px` }}>{children}</Box>
    </Paper>
  )
}

export default SectionCard
