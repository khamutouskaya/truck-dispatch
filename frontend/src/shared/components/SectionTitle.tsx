import Typography from '@mui/material/Typography'
import { colors, space } from '../styles/tokens.ts'

interface SectionTitleProps {
  children: string
}

function SectionTitle({ children }: SectionTitleProps) {
  return (
    <Typography variant="h3" component="h2" sx={{ color: colors.primary, mb: `${space.lg}px` }}>
      {children}
    </Typography>
  )
}

export default SectionTitle
