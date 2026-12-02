import StatusText from '@/shared/components/StatusText.tsx'
import { orderStatusLabels, orderStatusTones } from '../model/orderLabels.ts'
import type { OrderStatus } from '../model/types.ts'

interface OrderStatusLabelProps {
  status: OrderStatus
}

function OrderStatusLabel({ status }: OrderStatusLabelProps) {
  return <StatusText tone={orderStatusTones[status]}>{orderStatusLabels[status]}</StatusText>
}

export default OrderStatusLabel
