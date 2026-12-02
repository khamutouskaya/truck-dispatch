import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ActionIconButton from '@/shared/components/ActionIconButton.tsx'
import { formatQuantity } from '@/shared/lib/format.ts'
import { vehicleTypeLabels } from '../model/vehicleLabels.ts'
import type { Vehicle } from '../model/types.ts'

interface VehiclesTableProps {
  vehicles: Vehicle[]
  emptyMessage: string
  onOpen: (vehicle: Vehicle) => void
  onDelete: (vehicle: Vehicle) => void
}

function VehiclesTable({ vehicles, emptyMessage, onOpen, onDelete }: VehiclesTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nr rejestracyjny</TableCell>
            <TableCell>Nadwozie</TableCell>
            <TableCell>Ładowność</TableCell>
            <TableCell>Objętość</TableCell>
            <TableCell>Wysokość</TableCell>
            <TableCell>Masa własna</TableCell>
            <TableCell>Kierowca</TableCell>
            <TableCell>Akcje</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {vehicles.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} align="center">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
          {vehicles.map((vehicle) => (
            <TableRow key={vehicle.id} hover onClick={() => onOpen(vehicle)} sx={{ cursor: 'pointer' }}>
              <TableCell sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                {vehicle.registrationNumber}
              </TableCell>
              <TableCell>{vehicleTypeLabels[vehicle.type]}</TableCell>
              <TableCell>{formatQuantity(vehicle.capacityKg, 'kg')}</TableCell>
              <TableCell>{formatQuantity(vehicle.volumeM3, 'm³')}</TableCell>
              <TableCell>{formatQuantity(vehicle.heightM, 'm')}</TableCell>
              <TableCell>{formatQuantity(vehicle.emptyWeightKg, 'kg')}</TableCell>
              <TableCell>
                {vehicle.driverName ?? (
                  <Typography variant="inherit" component="span" color="text.secondary">
                    bez kierowcy
                  </Typography>
                )}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }} onClick={(event) => event.stopPropagation()}>
                <ActionIconButton
                  label="Profil i edycja"
                  icon={<EditOutlinedIcon />}
                  onClick={() => onOpen(vehicle)}
                />
                <ActionIconButton
                  label="Usuń"
                  icon={<DeleteOutlinedIcon />}
                  tone="danger"
                  onClick={() => onDelete(vehicle)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default VehiclesTable
