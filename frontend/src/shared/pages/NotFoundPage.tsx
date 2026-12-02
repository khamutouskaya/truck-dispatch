import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import PageHeader from '../components/PageHeader.tsx'
import { layout } from '../styles/tokens.ts'

function NotFoundPage() {
  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader title="Nie znaleziono strony" />
      <Typography color="text.secondary">Taki adres nie istnieje.</Typography>
    </Stack>
  )
}

export default NotFoundPage
