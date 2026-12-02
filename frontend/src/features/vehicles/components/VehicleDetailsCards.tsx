import DetailList, { type DetailItem } from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDate, formatQuantity } from '@/shared/lib/format.ts'
import { vehicleTypeLabels } from '../model/vehicleLabels.ts'
import type { Vehicle } from '../model/types.ts'

interface VehicleDetailsCardsProps {
  vehicle: Vehicle
}

const text = (value: string | null) => value ?? '—'
const date = (value: string | null) => (value === null ? '—' : formatDate(value))

function VehicleDetailsCards({ vehicle }: VehicleDetailsCardsProps) {
  const cards: { title: string; items: DetailItem[] }[] = [
    {
      title: 'Dane techniczne',
      items: [
        { label: 'Nadwozie', value: vehicleTypeLabels[vehicle.type] },
        { label: 'Ładowność', value: formatQuantity(vehicle.capacityKg, 'kg') },
        { label: 'Masa własna', value: formatQuantity(vehicle.emptyWeightKg, 'kg') },
        { label: 'Objętość', value: formatQuantity(vehicle.volumeM3, 'm³') },
        { label: 'Wysokość', value: formatQuantity(vehicle.heightM, 'm') },
      ],
    },
    {
      title: 'Dokumenty i terminy',
      items: [
        { label: 'VIN', value: text(vehicle.vin) },
        { label: 'Marka i model', value: [vehicle.brand, vehicle.model].filter(Boolean).join(' ') || '—' },
        { label: 'Rok produkcji', value: vehicle.productionYear ?? '—' },
        { label: 'Przegląd techniczny do', value: date(vehicle.inspectionValidUntil) },
        { label: 'Ubezpieczenie OC do', value: date(vehicle.insuranceValidUntil) },
        { label: 'Legalizacja tachografu do', value: date(vehicle.tachographValidUntil) },
      ],
    },
    {
      title: 'Serwis i przebieg',
      items: [
        { label: 'Przebieg', value: vehicle.mileageKm === null ? '—' : formatQuantity(vehicle.mileageKm, 'km') },
        { label: 'Następny serwis', value: date(vehicle.nextServiceDate) },
        { label: 'Notatki', value: text(vehicle.notes) },
      ],
    },
  ]

  return cards.map((card) => (
    <SectionCard key={card.title} title={card.title}>
      <DetailList items={card.items} />
    </SectionCard>
  ))
}

export default VehicleDetailsCards
