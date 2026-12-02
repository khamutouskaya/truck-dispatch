import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import StatusText from '@/shared/components/StatusText.tsx'
import { formatDateTime } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import { hasTrack, isTrackLive, orderStatusLabels, orderStatusTones } from '../model/mapLabels.ts'
import type { MapOrder, OrderTrack } from '../model/types.ts'

interface TrackPanelProps {
  orders: MapOrder[]
  orderId: number | null
  onOrderIdChange: (orderId: number | null) => void
  track: OrderTrack | null
  error: unknown
}

function TrackPanel({ orders, orderId, onOrderIdChange, track, error }: TrackPanelProps) {
  const trackable = orders.filter((order) => hasTrack(order.status) || order.id === orderId)
  const last = track?.points[track.points.length - 1]

  return (
    <Stack spacing={`${space.lg}px`}>
      <TextField
        select
        label="Zlecenie"
        value={orderId === null ? '' : String(orderId)}
        onChange={(e) => onOrderIdChange(e.target.value === '' ? null : Number(e.target.value))}
      >
        <MenuItem value="">
          <em>bez śladu</em>
        </MenuItem>
        {trackable.map((order) => (
          <MenuItem key={order.id} value={String(order.id)}>
            nr {order.id}: {order.loadingNodeName} → {order.unloadingNodeName} (
            {orderStatusLabels[order.status]})
          </MenuItem>
        ))}
      </TextField>
      {trackable.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Brak zleceń z przydzielonym kierowcą.
        </Typography>
      )}
      {error !== null && <ErrorAlert error={error} />}
      {track !== null && (
        <Stack spacing={`${space.xs}px`}>
          <Typography>
            Status: <StatusText tone={orderStatusTones[track.status]}>{orderStatusLabels[track.status]}</StatusText>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {last === undefined
              ? 'Podróż jeszcze się nie zaczęła — brak punktów.'
              : `Punktów: ${track.points.length}, ostatni: ${formatDateTime(last.recordedAt)}.`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isTrackLive(track.status)
              ? 'Kierowca jedzie — ślad odświeża się co 10 s.'
              : 'Zlecenie zamknięte — ślad się już nie zmieni.'}
          </Typography>
        </Stack>
      )}
    </Stack>
  )
}

export default TrackPanel
