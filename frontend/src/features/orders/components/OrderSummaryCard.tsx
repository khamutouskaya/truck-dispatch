import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import DetailList, { type DetailItem } from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDateTime, formatMinutes, formatQuantity } from '@/shared/lib/format.ts'
import { colors, space } from '@/shared/styles/tokens.ts'
import { routeModeLabels, tollPolicyLabel, vehicleTypeLabels } from '../model/orderLabels.ts'
import type { TransportOrder } from '../model/types.ts'

interface OrderSummaryCardProps {
  order: TransportOrder
}

function handlingTime(minutes: number | null): string {
  return minutes === null ? 'domyślny dla punktu' : formatMinutes(minutes)
}

function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const columns: { title: string; items: DetailItem[] }[] = [
    {
      title: 'Załadunek',
      items: [
        { label: 'Miejsce', value: order.loadingNodeName },
        { label: 'Termin', value: formatDateTime(order.loadingDeadline) },
        { label: 'Czas załadunku', value: handlingTime(order.estimatedLoadingMin) },
      ],
    },
    {
      title: 'Rozładunek',
      items: [
        { label: 'Miejsce', value: order.unloadingNodeName },
        { label: 'Termin', value: formatDateTime(order.deliveryDeadline) },
        { label: 'Czas rozładunku', value: handlingTime(order.estimatedUnloadingMin) },
      ],
    },
    {
      title: 'Ładunek',
      items: [
        { label: 'Masa', value: formatQuantity(order.cargoWeightKg, 'kg') },
        { label: 'Objętość', value: formatQuantity(order.cargoVolumeM3, 'm³') },
        { label: 'Nadwozie', value: vehicleTypeLabels[order.requiredVehicleType] },
      ],
    },
    {
      title: 'Trasa',
      items: [
        { label: 'Wybór trasy', value: routeModeLabels[order.routeMode] },
        { label: 'Drogi płatne', value: tollPolicyLabel(order.avoidTolls) },
      ],
    },
  ]

  return (
    <SectionCard title="Ładunek i terminy">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: `${space.xl}px`,
        }}
      >
        {columns.map((column) => (
          <Stack key={column.title} spacing={`${space.md}px`}>
            <Typography
              component="h3"
              sx={{
                fontSize: '1.0625rem',
                fontWeight: 700,
                color: colors.primary,
                pb: `${space.sm}px`,
                borderBottom: `2px solid ${colors.border}`,
              }}
            >
              {column.title}
            </Typography>
            <DetailList items={column.items} columns={1} />
          </Stack>
        ))}
      </Box>
    </SectionCard>
  )
}

export default OrderSummaryCard
