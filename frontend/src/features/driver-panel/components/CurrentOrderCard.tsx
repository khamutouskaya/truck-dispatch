import Typography from '@mui/material/Typography'
import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import StatusText from '@/shared/components/StatusText.tsx'
import { formatDateTime, formatQuantity } from '@/shared/lib/format.ts'
import { orderStatusLabels, orderStatusTones } from '../model/panelLabels.ts'
import type { MyOrder } from '../model/types.ts'

interface CurrentOrderCardProps {
  order: MyOrder | null
}

function CurrentOrderCard({ order }: CurrentOrderCardProps) {
  if (order === null) {
    return (
      <SectionCard title="Bieżące zlecenie">
        <Typography color="text.secondary">
          Nie masz teraz zlecenia. Dyspozytor przydzieli je automatycznie, gdy będziesz dostępny.
        </Typography>
      </SectionCard>
    )
  }
  return (
    <SectionCard title={`Bieżące zlecenie nr ${order.id}`}>
      <DetailList
        items={[
          {
            label: 'Status',
            value: <StatusText tone={orderStatusTones[order.status]}>{orderStatusLabels[order.status]}</StatusText>,
          },
          { label: 'Załadunek', value: order.loadingNodeName },
          { label: 'Załadunek do', value: formatDateTime(order.loadingDeadline) },
          { label: 'Rozładunek', value: order.unloadingNodeName },
          { label: 'Rozładunek do', value: formatDateTime(order.deliveryDeadline) },
          {
            label: 'Ładunek',
            value: `${formatQuantity(order.cargoWeightKg, 'kg')}, ${formatQuantity(order.cargoVolumeM3, 'm³')}`,
          },
        ]}
      />
    </SectionCard>
  )
}

export default CurrentOrderCard
