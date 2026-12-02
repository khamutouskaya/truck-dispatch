import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { colors } from '@/shared/styles/tokens.ts'

interface UserMenuProps {
  onLogout: () => void
}

function UserMenu({ onLogout }: UserMenuProps) {
  return (
    <Tooltip title="Wyloguj">
      <IconButton
        aria-label="Wyloguj"
        onClick={onLogout}
        sx={{
          color: colors.onPrimary,
          '&:hover': { backgroundColor: colors.secondary },
        }}
      >
        <LogoutOutlinedIcon />
      </IconButton>
    </Tooltip>
  )
}

export default UserMenu
