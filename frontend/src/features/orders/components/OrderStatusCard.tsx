import DetailList from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDateTime } from '@/shared/lib/format.ts'
import type { TransportOrder } from '../model/types.ts'
import OrderStatusLabel from './OrderStatusLabel.tsx'

interface OrderStatusCardProps {
  order: TransportOrder
}

function OrderStatusCard({ order }: OrderStatusCardProps) {
  return (
    <SectionCard title="Status">
      <DetailList
        items={[
          { label: 'Status', value: <OrderStatusLabel status={order.status} /> },
          { label: 'Kierowca', value: order.assignedDriverName ?? 'nieprzydzielone' },
          { label: 'Pojazd', value: order.assignedVehicleRegistration ?? '—' },
          { label: 'Utworzono', value: formatDateTime(order.createdAt) },
        ]}
      />
    </SectionCard>
  )
}

export default OrderStatusCard
