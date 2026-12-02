import { useState, type FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { fieldErrors } from '@/shared/api/problemDetail.ts'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { createDriver } from '../api/driversApi.ts'
import {
  emptyDriverForm,
  formToDriverRequest,
  validateDriverForm,
  type DriverFormErrors,
  type DriverFormValues,
} from '../model/driverForm.ts'

interface DriverFormDialogProps {
  onClose: () => void
  onSaved: () => void
}

function DriverFormDialog({ onClose, onSaved }: DriverFormDialogProps) {
  const [values, setValues] = useState<DriverFormValues>(emptyDriverForm)
  const [errors, setErrors] = useState<DriverFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  function setField(field: keyof DriverFormValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateDriverForm(values)
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSaving(true)
    try {
      await createDriver(formToDriverRequest(values))
      onSaved()
    } catch (e) {
      setErrors(fieldErrors(e))
      setServerError(e)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Nowy kierowca</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {serverError !== null && <ErrorAlert error={serverError} />}
            <TextField
              label="Imię"
              value={values.firstName}
              onChange={(e) => setField('firstName', e.target.value)}
              error={errors.firstName !== undefined}
              helperText={errors.firstName}
              required
              autoFocus
            />
            <TextField
              label="Nazwisko"
              value={values.lastName}
              onChange={(e) => setField('lastName', e.target.value)}
              error={errors.lastName !== undefined}
              helperText={errors.lastName}
              required
            />
            <TextField
              label="Telefon"
              value={values.phone}
              onChange={(e) => setField('phone', e.target.value)}
              error={errors.phone !== undefined}
              helperText={errors.phone ?? 'Opcjonalnie. Pozostałe dane uzupełnisz w profilu kierowcy.'}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={onClose} disabled={saving}>
            Anuluj
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Zapisywanie…' : 'Zapisz'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default DriverFormDialog
