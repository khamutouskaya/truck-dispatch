import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { colors, layout, radius, space } from '../styles/tokens.ts'

interface PageHeaderProps {
  title: string
  summary?: ReactNode
  action?: ReactNode
}

function PageHeader({ title, summary, action }: PageHeaderProps) {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: `${layout.blockGapPx}px`,
      }}
    >
      <Box>
        <Typography variant="h1" sx={{ color: colors.heading }}>
          {title}
        </Typography>
        <Box
          aria-hidden
          sx={{
            width: 44,
            height: space.xs,
            borderRadius: `${radius.sm}px`,
            backgroundColor: colors.secondary,
            mt: `${space.md}px`,
          }}
        />
        {summary !== undefined && (
          <Typography variant="h3" component="div" sx={{ color: colors.heading, mt: `${space.md}px` }}>
            {summary}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  )
}

export default PageHeader
