import { Suspense } from 'react'
import { Outlet } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { useAuth } from '@/features/auth/context/useAuth.ts'
import LoadingState from '@/shared/components/LoadingState.tsx'
import { colors, layout, space } from '@/shared/styles/tokens.ts'
import NavMenu from './NavMenu.tsx'
import { navItemsByRole } from './navItems.ts'
import UserMenu from './UserMenu.tsx'

const pagePadding = { xs: `${space.lg}px`, md: `${layout.pagePaddingPx}px` }

function AppLayout() {
  const { session, logout } = useAuth()

  if (session === null) {
    return null
  }

  return (
    <>
      <AppBar position="static">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: `${space.lg}px`,
            height: layout.headerHeightPx,
            px: pagePadding,
          }}
        >
          <Typography
            component="div"
            sx={{ fontSize: '1.1875rem', fontWeight: 700, color: colors.onPrimary, whiteSpace: 'nowrap' }}
          >
            Truck Dispatch
          </Typography>
          <Divider
            orientation="vertical"
            sx={{
              display: { xs: 'none', md: 'block' },
              height: space.xl,
              alignSelf: 'center',
              mx: { md: `${space.lg}px`, lg: `${layout.brandGapPx - space.lg}px` },
              borderColor: colors.secondary,
            }}
          />
          <NavMenu items={navItemsByRole[session.role]} />
          <UserMenu onLogout={logout} />
        </Box>
      </AppBar>
      <Box component="main" sx={{ p: pagePadding }}>
        <Suspense fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </Box>
    </>
  )
}

export default AppLayout
