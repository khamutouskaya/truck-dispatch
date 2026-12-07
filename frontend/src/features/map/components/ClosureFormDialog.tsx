import { useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { toDateTimeLocal } from '@/shared/lib/dateTimeLocal.ts'
import { space } from '@/shared/styles/tokens.ts'
import { createClosure } from '../api/mapApi.ts'
import {
  emptyClosureForm,
  toClosureRequest,
  validateClosureForm,
  type ClosureFormErrors,
  type ClosureFormValues,
} from '../model/closureForm.ts'
import type { RoadClosureCreated, RoadEdge } from '../model/types.ts'

interface ClosureFormDialogProps {
  edge: RoadEdge
  onClose: () => void
  onCreated: () => void
}

const DAY_MS = 24 * 60 * 60 * 1000

function ClosureFormDialog({ edge, onClose, onCreated }: ClosureFormDialogProps) {
  const [values, setValues] = useState<ClosureFormValues>(() => {
    const now = new Date()
    return emptyClosureForm(toDateTimeLocal(now), toDateTimeLocal(new Date(now.getTime() + DAY_MS)))
  })
  const [errors, setErrors] = useState<ClosureFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<RoadClosureCreated | null>(null)

  function fieldProps(field: keyof ClosureFormValues) {
    return {
      value: values[field],
      onChange: (e: { target: { value: string } }) =>
        setValues((previous) => ({ ...previous, [field]: e.target.value })),
      error: errors[field] !== undefined,
      helperText: errors[field],
      disabled: saving,
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateClosureForm(values)
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }
    setSaving(true)
    try {
      setResult(await createClosure(toClosureRequest(edge.id, values)))
      onCreated()
    } catch (e) {
      setServerError(e)
    } finally {
      setSaving(false)
    }
  }

  const title = `Zamknij odcinek ${edge.fromNodeName} – ${edge.toNodeName}`

  if (result !== null) {
    return (
      <Dialog open onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={`${space.md}px`}>
            <Alert severity="success">Zamknięcie zapisane. Działa w obu kierunkach.</Alert>
            {result.affectedOrders.length === 0 ? (
              <Typography variant="body2">Żadne przydzielone zlecenie nie przejeżdża przez ten odcinek.</Typography>
            ) : (
              <>
                <Alert severity="warning">
                  Przez ten odcinek przejeżdżają przydzielone zlecenia ({result.affectedOrders.length}) — sprawdź, czy
                  zdążą.
                </Alert>
                {result.affectedOrders.map((order) => (
                  <Typography key={order.id} variant="body2">
                    #{order.id}: {order.loadingNodeName} → {order.unloadingNodeName}
                    {order.driverName !== null && ` (${order.driverName})`}
                  </Typography>
                ))}
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={onClose}>
            Gotowe
          </Button>
        </DialogActions>
      </Dialog>
    )
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={`${space.lg}px`} sx={{ pt: `${space.sm}px` }}>
            {serverError !== null && <ErrorAlert error={serverError} />}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: `${space.lg}px` }}>
              <TextField
                label="Od"
                type="datetime-local"
                slotProps={{ inputLabel: { shrink: true } }}
                {...fieldProps('startAt')}
              />
              <TextField
                label="Do"
                type="datetime-local"
                slotProps={{ inputLabel: { shrink: true } }}
                {...fieldProps('endAt')}
              />
            </Box>
            <TextField label="Powód" placeholder="np. remont mostu" {...fieldProps('reason')} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={onClose} disabled={saving}>
            Anuluj
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Zapisywanie…' : 'Zamknij odcinek'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default ClosureFormDialog
