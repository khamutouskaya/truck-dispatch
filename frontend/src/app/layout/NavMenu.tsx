import { NavLink } from 'react-router'
import Box from '@mui/material/Box'
import { colors, layout, space, transitions } from '@/shared/styles/tokens.ts'
import type { NavItem } from './navItems.ts'

interface NavMenuProps {
  items: NavItem[]
}

function NavMenu({ items }: NavMenuProps) {
  return (
    <Box
      component="nav"
      sx={{
        display: 'flex',
        alignSelf: 'stretch',
        gap: { xs: `${space.xl}px`, md: `${space.xxl}px`, lg: `${layout.navGapPx}px` },
        flexGrow: 1,
        overflowX: 'auto',
      }}
    >
      {items.map((item) => (
        <Box
          key={item.to}
          component={NavLink}
          to={item.to}
          sx={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '1rem',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            color: colors.navInactive,
            textDecoration: 'none',
            transition: transitions.normal,
            borderTop: '3px solid transparent',
            borderBottom: '3px solid transparent',
            '&:hover': { color: colors.onPrimary },
            '&:focus-visible': { outline: `2px solid ${colors.accent}`, outlineOffset: 2 },
            '&.active': { color: colors.onPrimary, borderBottomColor: colors.accent },
          }}
        >
          {item.label}
        </Box>
      ))}
    </Box>
  )
}

export default NavMenu
