import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { roadTypeLabels, routeLegLabels } from '../model/orderLabels.ts'
import type { OrderRouteEdge } from '../model/types.ts'
import DelayFactorChange from './DelayFactorChange.tsx'

interface RouteEdgesTableProps {
  edges: OrderRouteEdge[]
}

const numeric = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const

const minutes = (value: number) => formatMinutes(Math.round(value))

function RouteEdgesTable({ edges }: RouteEdgesTableProps) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nr</TableCell>
            <TableCell>Odcinek</TableCell>
            <TableCell>Typ drogi</TableCell>
            <TableCell>Dystans</TableCell>
            <TableCell>Czas (plan)</TableCell>
            <TableCell>Czas (fakt)</TableCell>
            <TableCell>delayFactor przed → po</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {edges.map((edge) => (
            <TableRow key={edge.seq}>
              <TableCell sx={numeric}>{edge.seq + 1}</TableCell>
              <TableCell>
                <Typography variant="inherit" component="div">
                  {edge.fromNodeName} → {edge.toNodeName}
                </Typography>
                <Typography variant="body2" component="div" color="text.secondary">
                  {routeLegLabels[edge.leg]}
                </Typography>
              </TableCell>
              <TableCell>{roadTypeLabels[edge.roadType]}</TableCell>
              <TableCell sx={numeric}>{formatDecimal(edge.distanceKm, 1)} km</TableCell>
              <TableCell sx={numeric}>{minutes(edge.plannedTimeMin)}</TableCell>
              <TableCell sx={numeric}>{edge.actualTimeMin === null ? '—' : minutes(edge.actualTimeMin)}</TableCell>
              <TableCell sx={numeric}>
                <DelayFactorChange edge={edge} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default RouteEdgesTable
