import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import ActionIconButton from '@/shared/components/ActionIconButton.tsx'
import { formatMinutes } from '@/shared/lib/format.ts'
import { driverFullName } from '../model/driverLabels.ts'
import type { Driver } from '../model/types.ts'
import DriverLocation from './DriverLocation.tsx'
import DriverStatusLabel from './DriverStatusLabel.tsx'

interface DriversTableProps {
  drivers: Driver[]
  emptyMessage: string
  onOpen: (driver: Driver) => void
  onDelete: (driver: Driver) => void
}

function DriversTable({ drivers, emptyMessage, onOpen, onDelete }: DriversTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Kierowca</TableCell>
            <TableCell>Telefon</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Położenie</TableCell>
            <TableCell>Jazda dziś</TableCell>
            <TableCell>Jazda w tygodniu</TableCell>
            <TableCell>Bez przerwy</TableCell>
            <TableCell>Akcje</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {drivers.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} align="center">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
          {drivers.map((driver) => (
            <TableRow key={driver.id} hover onClick={() => onOpen(driver)} sx={{ cursor: 'pointer' }}>
              <TableCell>{driverFullName(driver)}</TableCell>
              <TableCell>{driver.phone ?? '—'}</TableCell>
              <TableCell>
                <DriverStatusLabel status={driver.status} />
              </TableCell>
              <TableCell>
                <DriverLocation driver={driver} />
              </TableCell>
              <TableCell>{formatMinutes(driver.drivingTimeTodayMin)}</TableCell>
              <TableCell>{formatMinutes(driver.drivingTimeWeekMin)}</TableCell>
              <TableCell>{formatMinutes(driver.continuousDrivingMin)}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }} onClick={(event) => event.stopPropagation()}>
                <ActionIconButton
                  label="Profil i edycja"
                  icon={<EditOutlinedIcon />}
                  onClick={() => onOpen(driver)}
                />
                <ActionIconButton
                  label="Usuń"
                  icon={<DeleteOutlinedIcon />}
                  tone="danger"
                  onClick={() => onDelete(driver)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default DriversTable
