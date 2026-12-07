import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { orderDetailsPath } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getLatestDecision, getOrders, getRoadNodes } from '../api/ordersApi.ts'
import CancelOrderDialog from '../components/CancelOrderDialog.tsx'
import OrderFormDialog from '../components/OrderFormDialog.tsx'
import OrdersFilterBar from '../components/OrdersFilterBar.tsx'
import OrdersTable from '../components/OrdersTable.tsx'
import { creationResult, type CreationResult } from '../model/creationResult.ts'
import { extensionNotice } from '../model/extensionNotice.ts'
import { emptyOrderFilter, filterOrders, newestFirst, type OrderFilter } from '../model/orderFilter.ts'
import type { TransportOrder } from '../model/types.ts'

type DialogState =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'cancel'; order: TransportOrder }

const REFRESH_MS = 10_000

function OrdersPage() {
  const navigate = useNavigate()
  const { data: orders, error, loading, reload } = useApi(getOrders)
  useAutoReload(reload, REFRESH_MS)
  const nodes = useApi(getRoadNodes)
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' })
  const [filter, setFilter] = useState<OrderFilter>(emptyOrderFilter)
  const [result, setResult] = useState<CreationResult | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const visibleOrders = orders === null ? null : newestFirst(filterOrders(orders, filter))

  function closeDialog() {
    setDialog({ kind: 'closed' })
  }

  async function handleCreated(order: TransportOrder) {
    closeDialog()
    setResult(creationResult(order))
    reload()
    if (order.status === 'ASSIGNED') {
      try {
        setNotice(extensionNotice(await getLatestDecision(order.id)))
      } catch {
        setNotice(null)
      }
    }
  }

  function handleCancelled() {
    closeDialog()
    reload()
  }

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader
        title="Zlecenia"
        action={
          <Button
            variant="contained"
            onClick={() => {
              setResult(null)
              setDialog({ kind: 'create' })
            }}
            disabled={nodes.data === null}
          >
            Nowe zlecenie
          </Button>
        }
      />

      {notice !== null && (
        <Alert severity="warning" onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}
      {result !== null && (
        <Alert severity={result.severity} onClose={() => setResult(null)}>
          {result.message}
        </Alert>
      )}

      <OrdersFilterBar filter={filter} nodes={nodes.data ?? []} onChange={setFilter} />

      {error !== null && <ErrorAlert error={error} onRetry={reload} />}
      {nodes.error !== null && <ErrorAlert error={nodes.error} onRetry={nodes.reload} />}

      {loading && orders === null && <LoadingState />}
      {visibleOrders !== null && (
        <OrdersTable
          orders={visibleOrders}
          emptyMessage={
            orders?.length === 0 ? 'Brak zleceń.' : 'Brak zleceń spełniających kryteria.'
          }
          onOpen={(order) => navigate(orderDetailsPath(order.id))}
          onCancel={(order) => setDialog({ kind: 'cancel', order })}
        />
      )}

      {nodes.data !== null && dialog.kind === 'create' && (
        <OrderFormDialog nodes={nodes.data} onClose={closeDialog} onCreated={handleCreated} />
      )}
      {dialog.kind === 'cancel' && (
        <CancelOrderDialog order={dialog.order} onClose={closeDialog} onCancelled={handleCancelled} />
      )}
    </Stack>
  )
}

export default OrdersPage
