import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { kmByRoadClass, type PlannedTrip } from '../model/orderRoute.ts'
import type { OrderRouteEdge } from '../model/types.ts'
import RouteFlow from './RouteFlow.tsx'

interface OrderRouteCardProps {
  edges: OrderRouteEdge[]
  planned: PlannedTrip | null
}

function OrderRouteCard({ edges, planned }: OrderRouteCardProps) {
  if (edges.length === 0) {
    return (
      <SectionCard title="Trasa">
        <Typography color="text.secondary">Trasa zostanie wyznaczona po przydzieleniu kierowcy.</Typography>
      </SectionCard>
    )
  }
  const { fastKm, otherKm } = kmByRoadClass(edges)
  return (
    <SectionCard title="Trasa">
      <Stack spacing={`${space.xl}px`} divider={<Divider flexItem />}>
        <RouteFlow edges={edges} />
        <DetailList
          minColumnPx={170}
          items={[
            {
              label: 'Dystans (plan)',
              value: planned === null ? '—' : `${formatDecimal(planned.distanceKm, 1)} km`,
            },
            {
              label: 'Czas do końca rozładunku (plan)',
              value: planned === null ? '—' : formatMinutes(Math.round(planned.durationMin)),
            },
            { label: 'Liczba odcinków', value: edges.length },
            { label: 'Autostrady i ekspresowe', value: `${formatDecimal(fastKm, 0)} km` },
            { label: 'Pozostałe drogi', value: `${formatDecimal(otherKm, 0)} km` },
          ]}
        />
      </Stack>
    </SectionCard>
  )
}

export default OrderRouteCard
