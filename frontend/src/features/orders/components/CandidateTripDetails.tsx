import DetailList from '@/shared/components/DetailList.tsx'
import { formatDateTime, formatDecimal, formatMinutes } from '@/shared/lib/format.ts'
import type { TripSummary } from '../model/types.ts'

interface CandidateTripDetailsProps {
  trip: TripSummary
}

const km = (value: number) => `${formatDecimal(value, 1)} km`
const minutes = (value: number) => formatMinutes(Math.round(value))

function CandidateTripDetails({ trip }: CandidateTripDetailsProps) {
  return (
    <DetailList
      minColumnPx={180}
      items={[
        { label: 'Dojazd do załadunku', value: km(trip.distanceToLoadingKm) },
        { label: 'w tym pierwsza mila', value: km(trip.firstMileKm) },
        { label: 'Jazda pusta', value: minutes(trip.emptyDrivingMin) },
        { label: 'Przyjazd na załadunek', value: formatDateTime(trip.arrivalAtLoading) },
        { label: 'Trasa z ładunkiem', value: km(trip.loadedDistanceKm) },
        { label: 'Jazda z ładunkiem', value: minutes(trip.loadedDrivingMin) },
        { label: 'Koniec rozładunku', value: formatDateTime(trip.finish) },
        { label: 'Przerwy 45 min', value: trip.breakCount },
        { label: 'Odpoczynki 11 h', value: trip.restCount },
        { label: 'Dzień przedłużony do 10 h', value: trip.extensionCount ? 'tak' : 'nie' },
        { label: 'Zapas jazdy na dziś', value: minutes(trip.remainingDrivingTodayMin) },
      ]}
    />
  )
}

export default CandidateTripDetails
