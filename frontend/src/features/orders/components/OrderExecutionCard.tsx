import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDateTime, formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { deviationPercent, formatDeviation, type PlannedTrip } from '../model/orderRoute.ts'
import type { OrderExecution } from '../model/types.ts'

interface OrderExecutionCardProps {
  execution: OrderExecution | null
  planned: PlannedTrip | null
}

function withPlan(actualText: string, plannedText: string | null, deviation: number | null): string {
  if (plannedText === null) {
    return actualText
  }
  return `${actualText} (plan ${plannedText}, ${formatDeviation(deviation)})`
}

function OrderExecutionCard({ execution, planned }: OrderExecutionCardProps) {
  if (execution === null) {
    return (
      <SectionCard title="Realizacja">
        <Typography color="text.secondary">
          Brak danych o realizacji — zlecenie zakończyło się przed zapisem danych rzeczywistych.
        </Typography>
      </SectionCard>
    )
  }
  const km = (value: number) => `${formatDecimal(value, 1)} km`
  const duration = (value: number) => formatMinutes(Math.round(value))

  return (
    <SectionCard title="Realizacja">
      <DetailList
        items={[
          { label: 'Start', value: formatDateTime(execution.startedAt) },
          { label: 'Koniec rozładunku', value: formatDateTime(execution.finishedAt) },
          {
            label: 'Czas realizacji',
            value: withPlan(
              duration(execution.durationMin),
              planned === null ? null : duration(planned.durationMin),
              planned === null ? null : deviationPercent(planned.durationMin, execution.durationMin),
            ),
          },
          {
            label: 'Przejechano (GPS)',
            value: withPlan(
              km(execution.actualDistanceKm),
              planned === null ? null : km(planned.distanceKm),
              planned === null ? null : deviationPercent(planned.distanceKm, execution.actualDistanceKm),
            ),
          },
          { label: 'Przerwy 45 min', value: execution.breakCount },
          { label: 'Odpoczynki 11 h', value: execution.restCount },
        ]}
      />
    </SectionCard>
  )
}

export default OrderExecutionCard
