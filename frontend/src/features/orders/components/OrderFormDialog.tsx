import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { fieldErrors } from '@/shared/api/problemDetail.ts'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import SearchSelect from '@/shared/components/SearchSelect.tsx'
import { space } from '@/shared/styles/tokens.ts'
import { createOrder, getTollComparison } from '../api/ordersApi.ts'
import {
  emptyOrderForm,
  formToOrderRequest,
  toDateTimeLocal,
  validateOrderForm,
  type OrderFormErrors,
  type OrderFormValues,
  type OrderTextField,
} from '../model/orderForm.ts'
import { routeModeLabels, routeModes, vehicleTypeLabels, vehicleTypes } from '../model/orderLabels.ts'
import { tollDecision } from '../model/tollComparison.ts'
import type { RoadNode, RouteMode, TollComparison, TransportOrder } from '../model/types.ts'
import TollDecisionPanel from './TollDecisionPanel.tsx'

interface OrderFormDialogProps {
  nodes: RoadNode[]
  onClose: () => void
  onCreated: (order: TransportOrder) => void
}

function OrderFormDialog({ nodes, onClose, onCreated }: OrderFormDialogProps) {
  const [values, setValues] = useState<OrderFormValues>(emptyOrderForm)
  const [errors, setErrors] = useState<OrderFormErrors>({})
  const [serverError, setServerError] = useState<unknown>(null)
  const [saving, setSaving] = useState(false)
  const [comparison, setComparison] = useState<TollComparison | null>(null)

  const [minDateTime] = useState(() => toDateTimeLocal(new Date()))

  function setField(field: OrderTextField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  function fieldProps(field: OrderTextField) {
    return {
      value: values[field],
      onChange: (e: { target: { value: string } }) => setField(field, e.target.value),
      error: errors[field] !== undefined,
      helperText: errors[field],
      disabled: saving,
    }
  }

  function handlingHint(nodeId: string): string {
    const node = nodes.find((n) => String(n.id) === nodeId)
    return node === undefined
      ? 'Opcjonalnie.'
      : `Puste = domyślnie ${node.defaultHandlingMin} min dla punktu ${node.name}.`
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateOrderForm(values, new Date())
    setErrors(validationErrors)
    setServerError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSaving(true)
    if (!values.avoidTolls) {
      await create(false)
      return
    }
    try {
      const request = formToOrderRequest(values)
      const result = await getTollComparison({
        loadingNodeId: request.loadingNodeId,
        unloadingNodeId: request.unloadingNodeId,
        cargoWeightKg: request.cargoWeightKg,
        routeMode: request.routeMode,
      })
      if (tollDecision(result) === 'none') {
        await create(true)
        return
      }
      setComparison(result)
      setSaving(false)
    } catch (e) {
      setServerError(e)
      setSaving(false)
    }
  }

  async function create(avoidTolls: boolean) {
    setSaving(true)
    setServerError(null)
    try {
      const created = await createOrder({
        ...formToOrderRequest(values),
        avoidTolls,
      })
      onCreated(created)
    } catch (e) {
      setErrors(fieldErrors(e))
      setServerError(e)
      setComparison(null)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{comparison === null ? 'Nowe zlecenie' : 'Trasa bez dróg płatnych'}</DialogTitle>
        <DialogContent>
          {comparison !== null ? (
            <TollDecisionPanel comparison={comparison} />
          ) : (
            <Stack spacing={`${space.lg}px`} sx={{ pt: `${space.sm}px` }}>
              {serverError !== null && <ErrorAlert error={serverError} />}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: `${space.lg}px`,
                }}
              >
                <SearchSelect
                  label="Załadunek"
                  required
                  autoFocus
                  placeholder="Zacznij pisać nazwę miasta"
                  noOptionsText="Brak takiego punktu"
                  options={nodes}
                  value={values.loadingNodeId}
                  onChange={(nodeId) => setField('loadingNodeId', nodeId)}
                  error={errors.loadingNodeId !== undefined}
                  helperText={errors.loadingNodeId}
                  disabled={saving}
                />
                <SearchSelect
                  label="Rozładunek"
                  required
                  placeholder="Zacznij pisać nazwę miasta"
                  noOptionsText="Brak takiego punktu"
                  options={nodes}
                  value={values.unloadingNodeId}
                  onChange={(nodeId) => setField('unloadingNodeId', nodeId)}
                  error={errors.unloadingNodeId !== undefined}
                  helperText={errors.unloadingNodeId}
                  disabled={saving}
                />

                <TextField
                  label="Załadunek do"
                  type="datetime-local"
                  required
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: minDateTime },
                  }}
                  {...fieldProps('loadingDeadline')}
                />
                <TextField
                  label="Rozładunek do"
                  type="datetime-local"
                  required
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: minDateTime },
                  }}
                  {...fieldProps('deliveryDeadline')}
                />

                <TextField
                  label="Masa ładunku"
                  required
                  slotProps={{
                    input: {
                      endAdornment: <InputAdornment position="end">kg</InputAdornment>,
                    },
                    htmlInput: { inputMode: 'numeric' },
                  }}
                  {...fieldProps('cargoWeightKg')}
                />
                <TextField
                  label="Objętość ładunku"
                  required
                  slotProps={{
                    input: {
                      endAdornment: <InputAdornment position="end">m³</InputAdornment>,
                    },
                    htmlInput: { inputMode: 'decimal' },
                  }}
                  {...fieldProps('cargoVolumeM3')}
                />

                <TextField select label="Nadwozie" required {...fieldProps('requiredVehicleType')}>
                  {vehicleTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {vehicleTypeLabels[type]}
                    </MenuItem>
                  ))}
                </TextField>
                <Box sx={{ display: { xs: 'none', sm: 'block' } }} />

                <TextField
                  label="Czas załadunku"
                  slotProps={{
                    input: {
                      endAdornment: <InputAdornment position="end">min</InputAdornment>,
                    },
                    htmlInput: { inputMode: 'numeric' },
                  }}
                  {...fieldProps('estimatedLoadingMin')}
                  helperText={errors.estimatedLoadingMin ?? handlingHint(values.loadingNodeId)}
                />
                <TextField
                  label="Czas rozładunku"
                  slotProps={{
                    input: {
                      endAdornment: <InputAdornment position="end">min</InputAdornment>,
                    },
                    htmlInput: { inputMode: 'numeric' },
                  }}
                  {...fieldProps('estimatedUnloadingMin')}
                  helperText={errors.estimatedUnloadingMin ?? handlingHint(values.unloadingNodeId)}
                />
              </Box>

              <Stack spacing={`${space.sm}px`}>
                <Typography variant="subtitle2" component="h3">
                  Trasa
                </Typography>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={`${space.lg}px`}
                  sx={{ alignItems: { sm: 'center' } }}
                >
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={values.routeMode}
                    disabled={saving}
                    onChange={(_, routeMode: RouteMode | null) =>
                      routeMode !== null && setValues((previous) => ({ ...previous, routeMode }))
                    }
                  >
                    {routeModes.map((mode) => (
                      <ToggleButton key={mode} value={mode}>
                        {routeModeLabels[mode]}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={values.avoidTolls}
                        disabled={saving}
                        onChange={(e) =>
                          setValues((previous) => ({
                            ...previous,
                            avoidTolls: e.target.checked,
                          }))
                        }
                      />
                    }
                    label="Bez dróg płatnych"
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Przed utworzeniem zlecenia pokażemy, o ile dłuższa jest trasa bez dróg płatnych.
                </Typography>
              </Stack>
            </Stack>
          )}
        </DialogContent>
        {comparison !== null ? (
          <DialogActions>
            <Button variant="outlined" onClick={() => setComparison(null)} disabled={saving}>
              Wróć
            </Button>
            <Button variant="outlined" onClick={() => create(false)} disabled={saving}>
              Jedź drogami płatnymi
            </Button>
            <Button
              variant="contained"
              onClick={() => create(true)}
              disabled={saving || comparison.withoutTolls === null}
            >
              {saving ? 'Przydzielanie kierowcy…' : 'Zatwierdź trasę bez opłat'}
            </Button>
          </DialogActions>
        ) : (
          <DialogActions>
            <Button variant="outlined" onClick={onClose} disabled={saving}>
              Anuluj
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? (values.avoidTolls ? 'Wyznaczanie trasy…' : 'Przydzielanie kierowcy…') : 'Utwórz i przydziel'}
            </Button>
          </DialogActions>
        )}
      </form>
    </Dialog>
  )
}

export default OrderFormDialog
