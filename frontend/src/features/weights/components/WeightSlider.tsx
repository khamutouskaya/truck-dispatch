import Box from '@mui/material/Box'
import Slider from '@mui/material/Slider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatDecimal } from '@/shared/lib/format.ts'
import { colors, space } from '@/shared/styles/tokens.ts'
import { weightLabels } from '../model/weightLabels.ts'
import { SLIDER_STEP, TOTAL } from '../model/weightsForm.ts'
import type { WeightKey } from '../model/types.ts'

interface WeightSliderProps {
  weightKey: WeightKey
  value: number
  defaultValue: number
  disabled: boolean
  onChange: (value: number) => void
}

const asWeight = (hundredths: number) => formatDecimal(hundredths / TOTAL, 2)

function WeightSlider({ weightKey, value, defaultValue, disabled, onChange }: WeightSliderProps) {
  const label = weightLabels[weightKey]
  const id = `weight-${weightKey}`
  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: `${space.md}px` }}>
        <Typography id={id} sx={{ fontWeight: 600, color: colors.heading }}>
          {label.code} {label.label}
        </Typography>
        <Typography sx={{ fontWeight: 600, fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>
          {asWeight(value)}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {label.description}
      </Typography>
      <Slider
        aria-labelledby={id}
        value={value}
        min={0}
        max={TOTAL}
        step={SLIDER_STEP}
        disabled={disabled}
        marks={[{ value: defaultValue, label: `domyślnie ${asWeight(defaultValue)}` }]}
        valueLabelDisplay="auto"
        valueLabelFormat={asWeight}
        onChange={(_, next) => onChange(next as number)}
        sx={{
          color: colors.secondary,
          mt: `${space.xs}px`,
          '& .MuiSlider-markLabel': { fontSize: 12, color: colors.textSecondary },
        }}
      />
    </Box>
  )
}

export default WeightSlider
