import { formatDecimal, formatMinutes, formatPercent } from '@/shared/lib/format.ts'
import type { RejectionReason } from './types.ts'

interface CriterionLabel {
  code: string
  label: string
  format: (raw: number) => string
}

function hoursToText(hours: number): string {
  return formatMinutes(Math.round(hours * 60))
}

const criterionLabels: Record<string, CriterionLabel> = {
  distanceToLoadingKm: {
    code: 'K1',
    label: 'Dojazd do załadunku',
    format: (km) => `${formatDecimal(km, 0)} km`,
  },
  timeToLoadingH: { code: 'K2', label: 'Czas do załadunku', format: hoursToText },
  remainingDrivingTodayH: { code: 'K3', label: 'Zapas jazdy bez noclegu', format: hoursToText },
  stopTimeH: { code: 'K4', label: 'Czas przerw i odpoczynków', format: hoursToText },
  stopCount: { code: 'K4', label: 'Przerwy i odpoczynki', format: (count) => formatDecimal(count, 0) },
  vehicleUtilization: { code: 'K5', label: 'Wykorzystanie ładowności', format: formatPercent },
}

export function criterionLabel(name: string): CriterionLabel {
  return criterionLabels[name] ?? { code: '', label: name, format: (raw) => formatDecimal(raw, 2) }
}

export function criterionDirection(higherIsBetter: boolean): string {
  return higherIsBetter ? 'więcej = lepiej' : 'mniej = lepiej'
}

export function formatScore(value: number): string {
  return formatDecimal(value, 3)
}

export const rejectionReasonLabels: Record<RejectionReason, string> = {
  NO_VEHICLE: 'Brak przypisanego pojazdu',
  NO_LOCATION: 'Nieznane położenie kierowcy',
  TYPE: 'Inny typ nadwozia',
  CAPACITY: 'Za mała ładowność lub objętość',
  TOO_FAR: 'Ponad 800 km w linii prostej do załadunku',
  NO_ROUTE: 'Brak trasy (ograniczenia masy lub wysokości)',
  LATE_LOADING: 'Nie zdąży na załadunek',
  LATE_DELIVERY: 'Nie zdąży z dostawą',
  WEEKLY_LIMIT: 'Przekroczyłby tygodniowy limit jazdy (56 h)',
  FORTNIGHT_LIMIT: 'Przekroczyłby limit jazdy w dwóch tygodniach (90 h)',
}
