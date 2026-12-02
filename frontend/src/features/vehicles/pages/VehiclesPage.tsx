import { useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { vehicleDetailsPath } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getVehicles } from '../api/vehiclesApi.ts'
import DeleteVehicleDialog from '../components/DeleteVehicleDialog.tsx'
import VehicleFormDialog from '../components/VehicleFormDialog.tsx'
import VehiclesFilterBar from '../components/VehiclesFilterBar.tsx'
import VehiclesTable from '../components/VehiclesTable.tsx'
import { emptyVehicleFilter, filterVehicles, type VehicleFilter } from '../model/vehicleFilter.ts'
import type { Vehicle } from '../model/types.ts'

type DialogState =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'delete'; vehicle: Vehicle }

function VehiclesPage() {
  const { data: vehicles, error, loading, reload } = useApi(getVehicles)
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' })
  const [filter, setFilter] = useState<VehicleFilter>(emptyVehicleFilter)
  const navigate = useNavigate()

  const visibleVehicles = vehicles === null ? null : filterVehicles(vehicles, filter)

  function closeDialog() {
    setDialog({ kind: 'closed' })
  }

  function closeDialogAndReload() {
    closeDialog()
    reload()
  }

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader
        title="Pojazdy"
        action={
          <Button
            variant="contained"
            onClick={() => setDialog({ kind: 'create' })}
            disabled={vehicles === null}
          >
            Dodaj pojazd
          </Button>
        }
      />

      <VehiclesFilterBar filter={filter} onChange={setFilter} />

      {error !== null && <ErrorAlert error={error} onRetry={reload} />}

      {loading && vehicles === null && <LoadingState />}
      {visibleVehicles !== null && (
        <VehiclesTable
          vehicles={visibleVehicles}
          emptyMessage={
            vehicles?.length === 0 ? 'Brak pojazdów.' : 'Brak pojazdów spełniających kryteria.'
          }
          onOpen={(vehicle) => navigate(vehicleDetailsPath(vehicle.id))}
          onDelete={(vehicle) => setDialog({ kind: 'delete', vehicle })}
        />
      )}

      {vehicles !== null && dialog.kind === 'create' && (
        <VehicleFormDialog
          vehicle={null}
          vehicles={vehicles}
          onClose={closeDialog}
          onSaved={closeDialogAndReload}
        />
      )}
      {dialog.kind === 'delete' && (
        <DeleteVehicleDialog
          vehicle={dialog.vehicle}
          onClose={closeDialog}
          onDeleted={closeDialogAndReload}
        />
      )}
    </Stack>
  )
}

export default VehiclesPage
