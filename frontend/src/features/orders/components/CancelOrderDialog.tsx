import { useState } from 'react'
import ConfirmDialog from '@/shared/components/ConfirmDialog.tsx'
import { cancelOrder } from '../api/ordersApi.ts'
import type { TransportOrder } from '../model/types.ts'

interface CancelOrderDialogProps {
  order: TransportOrder
  onClose: () => void
  onCancelled: () => void
}

function CancelOrderDialog({ order, onClose, onCancelled }: CancelOrderDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await cancelOrder(order.id)
      onCancelled()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  const route = `${order.loadingNodeName} → ${order.unloadingNodeName}`
  const driverNote =
    order.assignedDriverName === null
      ? ''
      : ` Kierowca ${order.assignedDriverName} znów będzie dostępny dla nowych zleceń.`

  return (
    <ConfirmDialog
      title={`Anulować zlecenie nr ${order.id}?`}
      message={`Zlecenie ${route} zostanie anulowane i pozostanie w historii.${driverNote}`}
      confirmLabel="Anuluj zlecenie"
      cancelLabel="Wróć"
      busy={busy}
      error={error}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  )
}

export default CancelOrderDialog
