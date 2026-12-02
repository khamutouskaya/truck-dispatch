import { useNavigate } from 'react-router'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import StatusText from '@/shared/components/StatusText.tsx'
import { orderDetailsPath } from '@/shared/config/paths.ts'
import { formatDateTime } from '@/shared/lib/format.ts'
import { orderStatusLabels, orderStatusTones } from '../model/driverLabels.ts'
import type { DriverOrder } from '../model/types.ts'

interface DriverOrdersTableProps {
  orders: DriverOrder[]
}

function DriverOrdersTable({ orders }: DriverOrdersTableProps) {
  const navigate = useNavigate()
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nr</TableCell>
            <TableCell>Trasa</TableCell>
            <TableCell>Załadunek do</TableCell>
            <TableCell>Rozładunek do</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center">
                Kierowca nie miał jeszcze zleceń.
              </TableCell>
            </TableRow>
          )}
          {orders.map((order) => (
            <TableRow key={order.id} hover onClick={() => navigate(orderDetailsPath(order.id))} sx={{ cursor: 'pointer' }}>
              <TableCell>{order.id}</TableCell>
              <TableCell>
                {order.loadingNodeName} → {order.unloadingNodeName}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(order.loadingDeadline)}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(order.deliveryDeadline)}</TableCell>
              <TableCell>
                <StatusText tone={orderStatusTones[order.status]}>{orderStatusLabels[order.status]}</StatusText>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default DriverOrdersTable
