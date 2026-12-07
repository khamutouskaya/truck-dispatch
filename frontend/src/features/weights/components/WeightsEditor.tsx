import { useState } from 'react'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { resetWeights, saveWeights } from '../api/weightsApi.ts'
import { weightKeys } from '../model/weightLabels.ts'
import { formToWeights, sameValues, TOTAL, weightsSum, weightsToForm } from '../model/weightsForm.ts'
import type { WeightKey, WeightsResponse } from '../model/types.ts'
import WeightSlider from './WeightSlider.tsx'
import WeightsSum from './WeightsSum.tsx'

interface WeightsEditorProps {
  weights: WeightsResponse
  onSaved: (message: string) => void
}

function WeightsEditor({ weights, onSaved }: WeightsEditorProps) {
  const saved = weightsToForm(weights.current)
  const defaults = weightsToForm(weights.defaults)
  const [values, setValues] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const sum = weightsSum(values)
  const changed = !sameValues(values, saved)

  function setWeight(key: WeightKey, value: number) {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true)
    setError(null)
    try {
      await action()
      onSaved(message)
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  return (
    <SectionCard plain title="Wagi kryteriów K1–K5">
      <Stack spacing={`${space.xl}px`}>
        {weightKeys.map((key) => (
          <WeightSlider
            key={key}
            weightKey={key}
            value={values[key]}
            defaultValue={defaults[key]}
            disabled={busy}
            onChange={(value) => setWeight(key, value)}
          />
        ))}
        <Divider />
        <WeightsSum sum={sum} />
        {error !== null && <ErrorAlert error={error} />}
        <Stack direction="row" sx={{ gap: `${space.md}px`, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            disabled={busy || !changed || sum !== TOTAL}
            onClick={() => run(() => saveWeights(formToWeights(values)), 'Wagi zapisane.')}
          >
            {busy ? 'Zapisywanie…' : 'Zapisz wagi'}
          </Button>
          <Button variant="outlined" disabled={busy || !changed} onClick={() => setValues(saved)}>
            Cofnij zmiany
          </Button>
          <Button
            variant="outlined"
            disabled={busy || (weights.isDefault && !changed)}
            onClick={() => run(resetWeights, 'Przywrócono wagi domyślne.')}
          >
            Przywróć domyślne
          </Button>
        </Stack>
      </Stack>
    </SectionCard>
  )
}

export default WeightsEditor
