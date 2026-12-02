import { useState } from 'react'
import ConfirmDialog from '@/shared/components/ConfirmDialog.tsx'
import { deleteVehicle } from '../api/vehiclesApi.ts'
import type { Vehicle } from '../model/types.ts'

interface DeleteVehicleDialogProps {
  vehicle: Vehicle
  onClose: () => void
  onDeleted: () => void
}

function DeleteVehicleDialog({ vehicle, onClose, onDeleted }: DeleteVehicleDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await deleteVehicle(vehicle.id)
      onDeleted()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  const driverNote =
    vehicle.driverName === null ? '' : ` Kierowca ${vehicle.driverName} zostanie bez pojazdu.`

  return (
    <ConfirmDialog
      title="Usunąć pojazd?"
      message={`Pojazd ${vehicle.registrationNumber} zostanie usunięty.${driverNote}`}
      confirmLabel="Usuń"
      busy={busy}
      error={error}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}

export default DeleteVehicleDialog
