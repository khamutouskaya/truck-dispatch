import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { rejectionReasonLabels } from '../model/assignmentLabels.ts'
import type { RejectedDriver } from '../model/types.ts'

interface RejectedDriversTableProps {
  rejected: RejectedDriver[]
}

function RejectedDriversTable({ rejected }: RejectedDriversTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Kierowca</TableCell>
            <TableCell>Pojazd</TableCell>
            <TableCell>Powody odrzucenia</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rejected.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} align="center">
                Nikt nie został odrzucony.
              </TableCell>
            </TableRow>
          )}
          {rejected.map((driver) => (
            <TableRow key={driver.driverId}>
              <TableCell>{driver.driverName}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {driver.vehicleRegistration ?? (
                  <Typography variant="inherit" component="span" color="text.secondary">
                    brak
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                {driver.reasons.map((reason) => (
                  <Typography key={reason} variant="inherit" component="div">
                    {rejectionReasonLabels[reason]}
                  </Typography>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default RejectedDriversTable
