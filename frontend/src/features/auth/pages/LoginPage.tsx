import { Navigate } from 'react-router'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { colors, radius, shadows, space } from '@/shared/styles/tokens.ts'
import LoginForm from '../components/LoginForm.tsx'
import { useAuth } from '../context/useAuth.ts'
import { homePath } from '../model/homePath.ts'

function LoginPage() {
  const { session } = useAuth()

  if (session !== null) {
    return <Navigate to={homePath(session.role)} replace />
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: `${space.lg}px`,
        backgroundColor: colors.surfacePanel,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: `${space.xl}px`, sm: `${space.xxl}px` },
          width: '100%',
          maxWidth: 440,
          border: `1px solid ${colors.border}`,
          borderRadius: `${radius.container}px`,
          boxShadow: shadows.base,
        }}
      >
        <Typography variant="h2" component="h1" sx={{ color: colors.heading, mb: `${space.xl}px` }}>
          Truck Dispatch
        </Typography>
        <LoginForm />
      </Paper>
    </Box>
  )
}

export default LoginPage
