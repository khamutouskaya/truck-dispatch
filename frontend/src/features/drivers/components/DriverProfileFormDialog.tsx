import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { fieldErrors } from '@/shared/api/problemDetail.ts'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { updateDriver } from '../api/driversApi.ts'
import {
  driverToProfileForm,
  profileFormToRequest,
  validateProfileForm,
  type DriverProfileFormErrors,
  type DriverProfileFormValues,
  type DriverProfileTextField,
} from '../model/driverProfile.ts'
import type { Driver } from '../model/types.ts'

interface DriverProfileFormDialogProps {
  driver: Driver
  onClose: () => void
  onSaved: () => void
}

interface FieldSpec {
  field: DriverProfileTextField
  label: string
  type?: 'date'
  required?: boolean
  multiline?: boolean
}

const sections: { title: string; fields: FieldSpec[] }[] = [
  {
    title: 'Podstawowe',
    fields: [
      { field: 'firstName', label: 'Imię', required: true },
      { field: 'lastName', label: 'Nazwisko', required: true },
      { field: 'phone', label: 'Telefon' },
      { field: 'email', label: 'E-mail' },
    ],
  },
  {
    title: 'Dane osobowe',
    fields: [
      { field: 'birthDate', label: 'Data urodzenia', type: 'date' },
      { field: 'pesel', label: 'PESEL' },
      { field: 'idDocumentNumber', label: 'Nr dowodu osobistego / paszportu' },
      { field: 'address', label: 'Adres' },
    ],
  },
  {
    title: 'Dokumenty kierowcy',
    fields: [
      { field: 'licenseNumber', label: 'Nr prawa jazdy' },
      { field: 'licenseCategories', label: 'Kategorie prawa jazdy' },
      { field: 'licenseValidUntil', label: 'Prawo jazdy ważne do', type: 'date' },
      { field: 'driverCardNumber', label: 'Nr karty kierowcy' },
      { field: 'driverCardValidUntil', label: 'Karta kierowcy ważna do', type: 'date' },
    ],
  },
  {
    title: 'Uprawnienia',
    fields: [
      { field: 'medicalValidUntil', label: 'Badania lekarskie i psychotesty ważne do', type: 'date' },
      { field: 'qualificationValidUntil', label: 'Świadectwo kwalifikacji ważne do', type: 'date' },
    ],
  },
  {
    title: 'Praca i kontakt',
    fields: [
      { field: 'hiredAt', label: 'Data zatrudnienia', type: 'date' },
      { field: 'emergencyContactName', label: 'Osoba do kontaktu' },
      { field: 'emergencyContactPhone', label: 'Telefon osoby do kontaktu' },
      { field: 'notes', label: 'Notatki dyspozytora', multiline: true },
    ],
  },
]

function DriverProfileFormDialog({ driver, onClose, onSaved }: DriverProfileFormDialogProps) {
  const [values, setValues] = useState<DriverProfileFormValues>(() => driverToProfileForm(driver))
  const [errors, setErrors] = useState<DriverProfileFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)

  function setField(field: DriverProfileTextField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateProfileForm(values, new Date())
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }
    setSaving(true)
    try {
      await updateDriver(driver.id, profileFormToRequest(values))
      onSaved()
    } catch (e) {
      setErrors(fieldErrors(e))
      setServerError(e)
      setSaving(false)
    }
  }

  function renderField({ field, label, type, required, multiline }: FieldSpec) {
    return (
      <TextField
        key={field}
        label={label}
        type={type}
        required={required}
        multiline={multiline}
        minRows={multiline ? 3 : undefined}
        value={values[field]}
        onChange={(e) => setField(field, e.target.value)}
        error={errors[field] !== undefined}
        helperText={errors[field]}
        disabled={saving}
        slotProps={type === 'date' ? { inputLabel: { shrink: true } } : undefined}
        sx={multiline ? { gridColumn: '1 / -1' } : undefined}
      />
    )
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Edycja danych kierowcy</DialogTitle>
        <DialogContent>
          <Stack spacing={`${space.xl}px`} sx={{ pt: `${space.sm}px` }}>
            {serverError !== null && <ErrorAlert error={serverError} />}
            {sections.map((section) => (
              <Stack key={section.title} spacing={`${space.md}px`}>
                <Typography variant="h3" component="h3">
                  {section.title}
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: `${space.lg}px`,
                  }}
                >
                  {section.fields.map(renderField)}
                  {section.title === 'Uprawnienia' && (
                    <>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={values.adr}
                            disabled={saving}
                            onChange={(e) => setValues((previous) => ({ ...previous, adr: e.target.checked }))}
                          />
                        }
                        label="Uprawnienia ADR (towary niebezpieczne)"
                      />
                      {values.adr && renderField({ field: 'adrValidUntil', label: 'ADR ważne do', type: 'date' })}
                    </>
                  )}
                </Box>
              </Stack>
            ))}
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

export default DriverProfileFormDialog
