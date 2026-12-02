import Typography from '@mui/material/Typography'
import type { TransportOrder } from '../model/types.ts'

interface OrderDriverCellProps {
  order: TransportOrder
}

function OrderDriverCell({ order }: OrderDriverCellProps) {
  if (order.assignedDriverName === null) {
    return (
      <Typography variant="inherit" color="text.secondary">
        nieprzydzielone
      </Typography>
    )
  }
  return (
    <>
      <Typography variant="inherit" component="div">
        {order.assignedDriverName}
      </Typography>
      {order.assignedVehicleRegistration !== null && (
        <Typography variant="body2" component="div" color="text.secondary">
          {order.assignedVehicleRegistration}
        </Typography>
      )}
    </>
  )
}

export default OrderDriverCell
