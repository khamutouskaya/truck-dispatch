import type { ReactNode } from 'react'
import { BrowserRouter } from 'react-router'
import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import { ThemeProvider } from '@mui/material/styles'
import AuthProvider from '@/features/auth/context/AuthProvider.tsx'
import { cssVariables } from '@/shared/styles/tokens.ts'
import { theme } from './theme.ts'

interface AppProvidersProps {
  children: ReactNode
}

const rootStyles = { ':root': cssVariables() }

function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={rootStyles} />
      <AuthProvider>
        <BrowserRouter>{children}</BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default AppProviders
