import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatDateTime } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import type { WeightsResponse } from '../model/types.ts'

interface WeightsHelpDialogProps {
  weights: WeightsResponse
  onClose: () => void
}

function WeightsHelpDialog({ weights, onClose }: WeightsHelpDialogProps) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Jak działają wagi</DialogTitle>
      <DialogContent>
        <Stack spacing={`${space.md}px`}>
          <Typography>
            Każdy kandydat dostaje za każde kryterium ocenę od 0 do 1 (normalizacja min-max wśród kandydatów:
            1 = najlepszy). Wynik kandydata liczymy jako <strong>wynik = Σ waga × ocena</strong>; wygrywa kandydat z najwyższym wynikiem.
          </Typography>
          <Typography>
            Większa waga = kryterium ma większy wpływ na wybór. Suma wag musi wynosić 1, żeby wynik był w przedziale
            0–1 i dało się porównywać decyzje.
          </Typography>
          <Typography>
            Nowe wagi działają od następnego przydziału. Wcześniejsze decyzje w szczegółach zlecenia pokazują wagi,
            z którymi zostały policzone.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {weights.updatedAt === null
              ? 'Obowiązują wagi domyślne z konfiguracji (application.yaml).'
              : `Ostatnia zmiana: ${formatDateTime(weights.updatedAt)}${weights.isDefault ? ' (wagi domyślne)' : ''}.`}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onClose}>
          Rozumiem
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default WeightsHelpDialog
