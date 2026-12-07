import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import { algorithmLabels } from '../model/mapLabels.ts'
import type { RouteResponse } from '../model/types.ts'

interface RouteComparisonTableProps {
  routes: RouteResponse[]
}

const cell = { px: '10px', py: '8px' } as const
const valueCell = { ...cell, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' } as const

const rows: { label: string; value: (route: RouteResponse) => string }[] = [
  { label: 'Czas', value: (route) => formatMinutes(Math.round(route.totalTimeMin)) },
  { label: 'Długość', value: (route) => `${formatDecimal(route.totalDistanceKm, 0)} km` },
  { label: 'W tym płatne', value: (route) => `${formatDecimal(route.tollDistanceKm, 0)} km` },
  { label: 'Zamknięte węzły', value: (route) => String(route.settledNodeCount) },
]

function RouteComparisonTable({ routes }: RouteComparisonTableProps) {
  return (
    <Table size="small" sx={{ tableLayout: 'fixed', width: '100%' }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ ...cell, width: '40%' }} />
          {routes.map((route) => (
            <TableCell key={route.algorithm} sx={cell}>
              {algorithmLabels[route.algorithm]}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label}>
            <TableCell sx={{ ...cell, fontWeight: 500 }}>{row.label}</TableCell>
            {routes.map((route) => (
              <TableCell key={route.algorithm} sx={valueCell}>
                {row.value(route)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default RouteComparisonTable
