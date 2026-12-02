import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

function LoadingState() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
      <CircularProgress aria-label="Ładowanie" />
    </Box>
  )
}

export default LoadingState
