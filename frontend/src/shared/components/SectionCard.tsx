import type { ReactNode } from 'react'
import Paper from '@mui/material/Paper'
import { colors, radius, shadows, space } from '../styles/tokens.ts'
import SectionTitle from './SectionTitle.tsx'

interface SectionCardProps {
  title: string
  children: ReactNode
}

function SectionCard({ title, children }: SectionCardProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: `${space.xl}px`,
        border: `1px solid ${colors.border}`,
        borderRadius: `${radius.card}px`,
        boxShadow: shadows.base,
      }}
    >
      <SectionTitle>{title}</SectionTitle>
      {children}
    </Paper>
  )
}

export default SectionCard
