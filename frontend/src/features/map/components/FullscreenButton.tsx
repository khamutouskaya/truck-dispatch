import FullscreenExitOutlinedIcon from '@mui/icons-material/FullscreenExitOutlined'
import FullscreenOutlinedIcon from '@mui/icons-material/FullscreenOutlined'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { colors, radius, shadows } from '@/shared/styles/tokens.ts'

interface FullscreenButtonProps {
  isFullscreen: boolean
  onToggle: () => void
}

function FullscreenButton({ isFullscreen, onToggle }: FullscreenButtonProps) {
  const label = isFullscreen ? 'Zamknij pełny ekran (Esc)' : 'Pełny ekran'
  return (
    <Tooltip title={label} placement="left" slotProps={{ popper: { disablePortal: true } }}>
      <IconButton
        aria-label={label}
        onClick={onToggle}
        sx={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 1000,
          backgroundColor: colors.surface,
          color: colors.text,
          border: `1px solid ${colors.borderInput}`,
          borderRadius: `${radius.input}px`,
          boxShadow: shadows.base,
          '&:hover': { backgroundColor: colors.tableHover, color: colors.secondary },
        }}
      >
        {isFullscreen ? <FullscreenExitOutlinedIcon /> : <FullscreenOutlinedIcon />}
      </IconButton>
    </Tooltip>
  )
}

export default FullscreenButton
