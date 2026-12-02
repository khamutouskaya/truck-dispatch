import { useState } from 'react'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ErrorAlert from '@/shared/components/ErrorAlert.tsx'
import LoadingState from '@/shared/components/LoadingState.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { useApi } from '@/shared/hooks/useApi.ts'
import { layout } from '@/shared/styles/tokens.ts'
import { getWeights } from '../api/weightsApi.ts'
import WeightsEditor from '../components/WeightsEditor.tsx'
import WeightsHelpDialog from '../components/WeightsHelpDialog.tsx'

function WeightsPage() {
  const weights = useApi(getWeights)
  const [message, setMessage] = useState<string | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)

  function handleSaved(text: string) {
    setMessage(text)
    weights.reload()
  }

  return (
    <Stack spacing={`${layout.blockGapPx}px`}>
      <PageHeader
        title="Wagi"
        action={
          <Button
            variant="outlined"
            startIcon={<HelpOutlineOutlinedIcon />}
            onClick={() => setHelpOpen(true)}
            disabled={weights.data === null}
          >
            Jak działają wagi?
          </Button>
        }
      />
      {message !== null && (
        <Alert severity="success" onClose={() => setMessage(null)}>
          {message} Działają od następnego przydziału.
        </Alert>
      )}
      {weights.error !== null && <ErrorAlert error={weights.error} onRetry={weights.reload} />}
      {weights.data === null ? (
        weights.loading && <LoadingState />
      ) : (
        <Box sx={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}>
          <WeightsEditor
            key={weights.data.updatedAt ?? 'default'}
            weights={weights.data}
            onSaved={handleSaved}
          />
        </Box>
      )}
      {helpOpen && weights.data !== null && (
        <WeightsHelpDialog weights={weights.data} onClose={() => setHelpOpen(false)} />
      )}
    </Stack>
  )
}

export default WeightsPage
