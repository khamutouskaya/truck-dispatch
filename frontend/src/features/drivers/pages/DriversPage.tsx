import { useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { driverDetailsPath } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getDrivers } from '../api/driversApi.ts'
import DeleteDriverDialog from '../components/DeleteDriverDialog.tsx'
import DriverFormDialog from '../components/DriverFormDialog.tsx'
import DriversFilterBar from '../components/DriversFilterBar.tsx'
import DriversTable from '../components/DriversTable.tsx'
import { emptyDriverFilter, filterDrivers, type DriverFilter } from '../model/driverFilter.ts'
import type { Driver } from '../model/types.ts'

type DialogState =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'delete'; driver: Driver }

function DriversPage() {
  const { data: drivers, error, loading, reload } = useApi(getDrivers)
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' })
  const [filter, setFilter] = useState<DriverFilter>(emptyDriverFilter)
  const navigate = useNavigate()

  const visibleDrivers = drivers === null ? null : filterDrivers(drivers, filter)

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
        title="Kierowcy"
        action={
          <Button variant="contained" onClick={() => setDialog({ kind: 'create' })}>
            Dodaj kierowcę
          </Button>
        }
      />

      <DriversFilterBar filter={filter} onChange={setFilter} />

      {error !== null && <ErrorAlert error={error} onRetry={reload} />}

      {loading && drivers === null && <LoadingState />}
      {visibleDrivers !== null && (
        <DriversTable
          drivers={visibleDrivers}
          emptyMessage={
            drivers?.length === 0 ? 'Brak kierowców.' : 'Brak kierowców spełniających kryteria.'
          }
          onOpen={(driver) => navigate(driverDetailsPath(driver.id))}
          onDelete={(driver) => setDialog({ kind: 'delete', driver })}
        />
      )}

      {dialog.kind === 'create' && <DriverFormDialog onClose={closeDialog} onSaved={closeDialogAndReload} />}
      {dialog.kind === 'delete' && (
        <DeleteDriverDialog
          driver={dialog.driver}
          onClose={closeDialog}
          onDeleted={closeDialogAndReload}
        />
      )}
    </Stack>
  )
}

export default DriversPage
