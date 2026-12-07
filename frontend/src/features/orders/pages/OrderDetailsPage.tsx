import { useCallback, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import SectionTitle from '@/shared/components/SectionTitle.tsx'
import { mapWithOrderPath, paths } from '@/shared/config/paths.ts'
import { useApi } from '@/shared/hooks/useApi.ts'
import { formatDateTime } from '@/shared/lib/format.ts'
import { useAutoReload } from '@/shared/hooks/useAutoReload.ts'
import { layout, space } from '@/shared/styles/tokens.ts'
import { assignOrder, getLatestDecision, getOrder, getOrderRoute } from '../api/ordersApi.ts'
import CandidateRankingTable from '../components/CandidateRankingTable.tsx'
import OrderExecutionCard from '../components/OrderExecutionCard.tsx'
import OrderRouteCard from '../components/OrderRouteCard.tsx'
import OrderStatusCard from '../components/OrderStatusCard.tsx'
import OrderSummaryCard from '../components/OrderSummaryCard.tsx'
import RejectedDriversTable from '../components/RejectedDriversTable.tsx'
import RouteEdgesTable from '../components/RouteEdgesTable.tsx'
import { decisionOutcome } from '../model/decisionOutcome.ts'
import { extensionNotice } from '../model/extensionNotice.ts'
import { isLoadingDeadlinePassed } from '../model/loadingDeadline.ts'
import { plannedTrip } from '../model/orderRoute.ts'

const REFRESH_MS = 10_000

function OrderDetailsPage() {
  const orderId = Number(useParams().orderId)

  const fetchOrder = useCallback(() => getOrder(orderId), [orderId])
  const fetchDecision = useCallback(() => getLatestDecision(orderId), [orderId])
  const order = useApi(fetchOrder)
  const decision = useApi(fetchDecision)
  const status = order.data?.status
  const fetchRoute = useCallback(
    () => (status === undefined ? Promise.resolve(null) : getOrderRoute(orderId)),
    [orderId, status],
  )
  const route = useApi(fetchRoute)
  const onTheWay = status === 'ASSIGNED' || status === 'IN_PROGRESS'
  useAutoReload(order.reload, REFRESH_MS, onTheWay)

  const [assigning, setAssigning] = useState(false)
  const [assignError, setAssignError] = useState<unknown>(null)
  const [now] = useState(() => new Date())

  async function handleAssign() {
    setAssigning(true)
    setAssignError(null)
    try {
      await assignOrder(orderId)
      order.reload()
      decision.reload()
    } catch (e) {
      setAssignError(e)
    } finally {
      setAssigning(false)
    }
  }

  const backButton = (
    <Button
      variant="outlined"
      component={RouterLink}
      to={paths.orders}
      startIcon={<ArrowBackOutlinedIcon />}
      sx={{ alignSelf: 'flex-start' }}
    >
      Wróć do listy
    </Button>
  )

  if (order.error !== null) {
    return (
      <Stack spacing={`${layout.blockGapPx}px`}>
        {backButton}
        <ErrorAlert error={order.error} onRetry={order.reload} />
      </Stack>
    )
  }
  if (order.data === null) {
    return <LoadingState />
  }

  const current = order.data
  const deadlinePassed = isLoadingDeadlinePassed(current, now)
  const outcome =
    !decision.loading && decision.error === null ? decisionOutcome(decision.data) : null
  const tenHourDay =
    current.status === 'ASSIGNED' || current.status === 'IN_PROGRESS' ? extensionNotice(decision.data) : null
  const planned = plannedTrip(decision.data)
  const routeEdges = route.data?.edges ?? []

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      {backButton}
      <PageHeader
        title={`Zlecenie nr ${current.id}`}
        summary={`${current.loadingNodeName} → ${current.unloadingNodeName}`}
        action={
          <Stack direction="row" sx={{ gap: `${space.md}px`, flexWrap: 'wrap' }}>
            {current.assignedDriverId !== null && (
              <Button
                variant="outlined"
                component={RouterLink}
                to={mapWithOrderPath(current.id)}
                startIcon={<MapOutlinedIcon />}
              >
                Pokaż na mapie
              </Button>
            )}
            {current.status === 'NEW' && (
              <Button variant="contained" onClick={handleAssign} disabled={assigning || deadlinePassed}>
                {assigning ? 'Przydzielanie…' : 'Uruchom przydział ponownie'}
              </Button>
            )}
          </Stack>
        }
      />

      {deadlinePassed && (
        <Alert severity="warning">
          Termin załadunku ({formatDateTime(current.loadingDeadline)}) już minął — żaden kierowca nie zdąży, dlatego
          przydział nie jest możliwy. Utwórz nowe zlecenie z aktualnymi terminami albo anuluj to.
        </Alert>
      )}
      {tenHourDay !== null && <Alert severity="warning">{tenHourDay}</Alert>}
      {assignError !== null && <ErrorAlert error={assignError} />}

      <OrderStatusCard order={current} />

      {route.error !== null && <ErrorAlert error={route.error} onRetry={route.reload} />}
      {route.data !== null && (
        <>
          <OrderRouteCard edges={routeEdges} planned={planned} />
          {routeEdges.length > 0 && (
            <SectionCard title="Odcinki trasy">
              <RouteEdgesTable edges={routeEdges} />
            </SectionCard>
          )}
          {current.status === 'DONE' && <OrderExecutionCard execution={route.data.execution} planned={planned} />}
        </>
      )}

      <OrderSummaryCard order={current} />

      {decision.error !== null && <ErrorAlert error={decision.error} onRetry={decision.reload} />}
      {decision.loading && decision.data === null && <LoadingState />}
      {outcome !== null && <Alert severity={outcome.severity}>{outcome.message}</Alert>}

      {decision.data !== null && (
        <>
          <section>
            <SectionTitle>Ranking kandydatów</SectionTitle>
            <CandidateRankingTable
              criteria={decision.data.criteria}
              ranking={decision.data.ranking}
            />
          </section>
          <section>
            <SectionTitle>Odrzuceni kierowcy</SectionTitle>
            <RejectedDriversTable rejected={decision.data.rejected} />
          </section>
        </>
      )}
    </Stack>
  )
}

export default OrderDetailsPage
