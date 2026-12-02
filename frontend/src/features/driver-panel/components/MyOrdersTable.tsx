import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import StatusText from '@/shared/components/StatusText.tsx'
import { formatDateTime, formatQuantity } from '@/shared/lib/format.ts'
import { orderStatusLabels, orderStatusTones } from '../model/panelLabels.ts'
import type { MyOrder } from '../model/types.ts'

interface MyOrdersTableProps {
  orders: MyOrder[]
}

const numeric = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const

function MyOrdersTable({ orders }: MyOrdersTableProps) {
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
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center">
                Nie masz jeszcze żadnych zleceń.
              </TableCell>
            </TableRow>
          )}
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell sx={numeric}>{order.id}</TableCell>
              <TableCell>{order.loadingNodeName}</TableCell>
              <TableCell sx={numeric}>{formatDateTime(order.loadingDeadline)}</TableCell>
              <TableCell>{order.unloadingNodeName}</TableCell>
              <TableCell sx={numeric}>{formatDateTime(order.deliveryDeadline)}</TableCell>
              <TableCell sx={numeric}>{formatQuantity(order.cargoWeightKg, 'kg')}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <StatusText tone={orderStatusTones[order.status]}>{orderStatusLabels[order.status]}</StatusText>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default MyOrdersTable
