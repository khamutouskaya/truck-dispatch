import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { space } from '@/shared/styles/tokens.ts'

interface LegendItemProps {
  color: string
  label: string
  shape: 'line' | 'dashed' | 'dot'
}

function LegendItem({ color, label, shape }: LegendItemProps) {
  const swatch =
    shape === 'dot'
      ? { width: 12, height: 12, borderRadius: '50%', backgroundColor: color }
      : { width: 24, height: 0, borderTop: `4px ${shape === 'dashed' ? 'dashed' : 'solid'} ${color}` }
  return (
    <Stack direction="row" spacing={`${space.sm}px`} sx={{ alignItems: 'center' }}>
      <Box aria-hidden sx={{ flexShrink: 0, ...swatch }} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  )
}

export default LegendItem
