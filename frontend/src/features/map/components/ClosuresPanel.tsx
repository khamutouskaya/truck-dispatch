import { useState } from 'react'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { formatDateTime } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { deleteClosure } from '../api/mapApi.ts'
import { currentClosures } from '../model/closureForm.ts'
import { closureColor } from '../model/mapLabels.ts'
import type { RoadClosure } from '../model/types.ts'
import LegendItem from './LegendItem.tsx'

interface ClosuresPanelProps {
  closures: RoadClosure[]
  onChanged: () => void
}

function describe(closure: RoadClosure): string {
  return `${formatDateTime(closure.startAt)} – ${formatDateTime(closure.endAt)}`
}

function ClosuresPanel({ closures, onChanged }: ClosuresPanelProps) {
  const [error, setError] = useState<unknown>(null)
  const [now] = useState(() => new Date())
  const current = currentClosures(closures, now)

  async function handleDelete(id: number) {
    setError(null)
    try {
      await deleteClosure(id)
      onChanged()
    } catch (e) {
      setError(e)
    }
  }

  return (
    <Stack spacing={`${space.md}px`}>
      <Typography variant="body2" color="text.secondary">
        Kliknij drogę na mapie i wybierz „Zamknij odcinek”. Zamknięcie działa w obu kierunkach.
      </Typography>
      <LegendItem color={closureColor} label="odcinek zamknięty" shape="dashed" />
      {error !== null && <ErrorAlert error={error} />}
      {current.length === 0 ? (
        <Typography variant="body2">Brak aktywnych ani zaplanowanych zamknięć.</Typography>
      ) : (
        current.map((closure) => (
          <Stack key={closure.id} direction="row" spacing={`${space.sm}px`} sx={{ alignItems: 'flex-start' }}>
            <Stack sx={{ flexGrow: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {closure.fromNodeName} – {closure.toNodeName} {closure.active ? '' : '(zaplanowane)'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {describe(closure)}
              </Typography>
              {closure.reason !== null && (
                <Typography variant="body2" color="text.secondary">
                  {closure.reason}
                </Typography>
              )}
            </Stack>
            <IconButton aria-label="Usuń zamknięcie" size="small" onClick={() => handleDelete(closure.id)}>
              <DeleteOutlinedIcon fontSize="small" />
            </IconButton>
          </Stack>
        ))
      )}
    </Stack>
  )
}

export default ClosuresPanel
