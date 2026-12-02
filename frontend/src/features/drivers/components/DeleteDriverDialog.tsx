import { useState } from 'react'
import ConfirmDialog from '@/shared/components/ConfirmDialog.tsx'
import { deleteDriver } from '../api/driversApi.ts'
import { driverFullName } from '../model/driverLabels.ts'
import type { Driver } from '../model/types.ts'

interface DeleteDriverDialogProps {
  driver: Driver
  onClose: () => void
  onDeleted: () => void
}

function DeleteDriverDialog({ driver, onClose, onDeleted }: DeleteDriverDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await deleteDriver(driver.id)
      onDeleted()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  return (
    <ConfirmDialog
      title="Usunąć kierowcę?"
      message={`Kierowca ${driverFullName(driver)} zostanie usunięty. Jego pojazd zostanie bez kierowcy.`}
      confirmLabel="Usuń"
      busy={busy}
      error={error}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}

export default DeleteDriverDialog
