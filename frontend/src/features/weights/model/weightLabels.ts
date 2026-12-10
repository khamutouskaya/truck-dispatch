import type { WeightKey } from './types.ts'

export interface WeightLabel {
  code: string
  label: string
  description: string
}

export const weightKeys: WeightKey[] = [
  'distanceToLoading',
  'timeToLoading',
  'remainingDrivingToday',
  'stopCount',
  'vehicleUtilization',
]

export const weightLabels: Record<WeightKey, WeightLabel> = {
  distanceToLoading: {
    code: 'K1',
    label: 'Dojazd do załadunku',
    description: 'Kilometry pustej jazdy do miejsca załadunku — mniej = lepiej',
  },
  timeToLoading: {
    code: 'K2',
    label: 'Czas do załadunku',
    description: 'Za ile godzin kierowca będzie na załadunku (z przerwami) — mniej = lepiej',
  },
  remainingDrivingToday: {
    code: 'K3',
    label: 'Zapas jazdy bez noclegu',
    description: 'Ile czasu jazdy zostanie kierowcy po zleceniu; 0, jeśli w trasie musi odpocząć 11 h — więcej = lepiej',
  },
  stopCount: {
    code: 'K4',
    label: 'Czas przerw i odpoczynków',
    description: 'Godziny postoju w trakcie zlecenia: przerwa 45 min, odpoczynek 11 h — mniej = lepiej',
  },
  vehicleUtilization: {
    code: 'K5',
    label: 'Wykorzystanie ładowności',
    description: 'Masa ładunku / ładowność pojazdu — więcej = lepiej',
  },
}
