import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatDecimal } from '@/shared/lib/format.ts'
import { space, statusTones } from '@/shared/styles/tokens.ts'
import { sumHint, TOTAL } from '../model/weightsForm.ts'

interface WeightsSumProps {
  sum: number
}

function WeightsSum({ sum }: WeightsSumProps) {
  const hint = sumHint(sum)
  const tone = hint === null ? statusTones.positive : statusTones.negative
  return (
    <Stack direction="row" spacing={`${space.sm}px`} sx={{ alignItems: 'baseline', flexWrap: 'wrap' }}>
      <Typography sx={{ fontWeight: 600 }}>Suma wag:</Typography>
      <Typography sx={{ fontWeight: 600, fontSize: 20, color: tone.text, fontVariantNumeric: 'tabular-nums' }}>
        {formatDecimal(sum / TOTAL, 2)}
      </Typography>
      <Typography sx={{ color: tone.text }}>
        {hint === null ? '— poprawnie' : `— ${hint}, musi być 1,00`}
      </Typography>
    </Stack>
  )
}

export default WeightsSum
