import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import ActionIconButton from '@/shared/components/ActionIconButton.tsx'
import { formatDateTime, formatQuantity } from '@/shared/lib/format.ts'
import { canCancel, vehicleTypeLabels } from '../model/orderLabels.ts'
import type { TransportOrder } from '../model/types.ts'
import OrderDriverCell from './OrderDriverCell.tsx'
import OrderStatusLabel from './OrderStatusLabel.tsx'

interface OrdersTableProps {
  orders: TransportOrder[]
  emptyMessage: string
  onOpen: (order: TransportOrder) => void
  onCancel: (order: TransportOrder) => void
}

const numeric = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const

function OrdersTable({ orders, emptyMessage, onOpen, onCancel }: OrdersTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nr</TableCell>
            <TableCell>Załadunek</TableCell>
            <TableCell>Załadunek do</TableCell>
            <TableCell>Rozładunek</TableCell>
            <TableCell>Rozładunek do</TableCell>
            <TableCell>Masa</TableCell>
            <TableCell>Nadwozie</TableCell>
            <TableCell>Kierowca</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Akcje</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={10} align="center">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
          {orders.map((order) => (
            <TableRow key={order.id} hover onClick={() => onOpen(order)} sx={{ cursor: 'pointer' }}>
              <TableCell sx={numeric}>{order.id}</TableCell>
              <TableCell>{order.loadingNodeName}</TableCell>
              <TableCell sx={numeric}>{formatDateTime(order.loadingDeadline)}</TableCell>
              <TableCell>{order.unloadingNodeName}</TableCell>
              <TableCell sx={numeric}>{formatDateTime(order.deliveryDeadline)}</TableCell>
              <TableCell sx={numeric}>{formatQuantity(order.cargoWeightKg, 'kg')}</TableCell>
              <TableCell>{vehicleTypeLabels[order.requiredVehicleType]}</TableCell>
              <TableCell>
                <OrderDriverCell order={order} />
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <OrderStatusLabel status={order.status} />
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }} onClick={(event) => event.stopPropagation()}>
                <ActionIconButton
                  label="Szczegóły i ranking kandydatów"
                  icon={<VisibilityOutlinedIcon />}
                  onClick={() => onOpen(order)}
                />
                {canCancel(order.status) && (
                  <ActionIconButton
                    label="Anuluj zlecenie"
                    icon={<BlockOutlinedIcon />}
                    tone="danger"
                    onClick={() => onCancel(order)}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default OrdersTable
