import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { errorMessage } from '../api/problemDetail.ts'

interface ErrorAlertProps {
  error: unknown
  onRetry?: () => void
}

function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Spróbuj ponownie
          </Button>
        )
      }
    >
      {errorMessage(error)}
    </Alert>
  )
}

export default ErrorAlert
