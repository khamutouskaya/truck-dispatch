import type { ReactNode } from 'react'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { colors } from '../styles/tokens.ts'

interface ActionIconButtonProps {
  label: string
  icon: ReactNode
  tone?: 'default' | 'danger'
  onClick: () => void
}

function ActionIconButton({ label, icon, tone = 'default', onClick }: ActionIconButtonProps) {
  const hover =
    tone === 'danger'
      ? { color: colors.danger, backgroundColor: colors.dangerSoft }
      : { color: colors.secondary, backgroundColor: colors.tableHead }

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        onClick={onClick}
        sx={{
          color: colors.textSecondary,
          '& .MuiSvgIcon-root': { fontSize: 20 },
          '&:hover': hover,
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  )
}

export default ActionIconButton
