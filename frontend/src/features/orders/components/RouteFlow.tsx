import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { colors, radius, space } from '@/shared/styles/tokens.ts'
import { stopRoleLabels } from '../model/orderLabels.ts'
import { routeStops } from '../model/orderRoute.ts'
import type { OrderRouteEdge } from '../model/types.ts'

interface RouteFlowProps {
  edges: OrderRouteEdge[]
}

function RouteFlow({ edges }: RouteFlowProps) {
  const stops = routeStops(edges)
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: `${space.sm}px` }}>
      {stops.map((stop, index) => {
        const marked = stop.role !== 'via'
        return (
          <Box key={`${stop.name}-${index}`} sx={{ display: 'flex', alignItems: 'center', gap: `${space.sm}px` }}>
            <Box
              sx={{
                px: `${space.md}px`,
                py: `${space.xs}px`,
                borderRadius: `${radius.card}px`,
                border: `1px solid ${marked ? colors.secondary : colors.border}`,
                backgroundColor: marked ? colors.tableHead : colors.surface,
              }}
            >
              <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{stop.name}</Typography>
              {marked && (
                <Typography variant="body2" color="text.secondary">
                  {stopRoleLabels[stop.role]}
                </Typography>
              )}
            </Box>
            {index < stops.length - 1 && (
              <ArrowForwardOutlinedIcon fontSize="small" sx={{ color: colors.textSecondary }} />
            )}
          </Box>
        )
      })}
    </Box>
  )
}

export default RouteFlow
