import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { routeDescription, type PlannedTrip } from '../model/orderRoute.ts'
import type { OrderRouteEdge } from '../model/types.ts'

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
  return (
    <SectionCard title="Trasa">
      <DetailList
        items={[
          {
            label: 'Przebieg',
            value: (
              <Typography component="span" sx={{ fontSize: '1.125rem', fontWeight: 600 }}>
                {routeDescription(edges)}
              </Typography>
            ),
          },
          { label: 'Liczba odcinków', value: edges.length },
          {
            label: 'Dystans (plan)',
            value: planned === null ? '—' : `${formatDecimal(planned.distanceKm, 1)} km`,
          },
          {
            label: 'Czas do końca rozładunku (plan)',
            value: planned === null ? '—' : formatMinutes(Math.round(planned.durationMin)),
          },
        ]}
      />
    </SectionCard>
  )
}

export default OrderRouteCard
