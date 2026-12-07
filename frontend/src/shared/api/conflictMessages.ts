import { formatDateTime, formatDecimal, formatQuantity } from '../lib/format.ts'

type Params = Record<string, unknown>

const vehicleTypeLabels: Record<string, string> = {
  TILT: 'Plandeka',
  REFRIGERATOR: 'Chłodnia',
  TANKER: 'Cysterna',
  FLATBED: 'Platforma',
  CONTAINER: 'Kontenerowa',
}

const orderStatusLabels: Record<string, string> = {
  NEW: 'Nowe',
  ASSIGNED: 'Przydzielone',
  IN_PROGRESS: 'W realizacji',
  DONE: 'Zakończone',
  CANCELLED: 'Anulowane',
}

function text(params: Params, key: string): string {
  const value = params[key]
  return typeof value === 'string' ? value : ''
}

function number(params: Params, key: string): number | null {
  const value = params[key]
  return typeof value === 'number' ? value : null
}

function vehicleType(params: Params): string {
  const code = text(params, 'vehicleType')
  return vehicleTypeLabels[code] ?? code
}

function orderStatus(params: Params): string {
  const code = text(params, 'status')
  return orderStatusLabels[code] ?? code
}

function noVehicleForCargo(params: Params): string {
  const type = vehicleType(params)
  const maxCapacityKg = number(params, 'maxCapacityKg')
  const maxVolumeM3 = number(params, 'maxVolumeM3')
  if (maxCapacityKg === null || maxVolumeM3 === null) {
    return `We flocie nie ma żadnego pojazdu typu ${type}. Wybierz inny rodzaj nadwozia.`
  }
  const cargo = `${formatQuantity(number(params, 'cargoWeightKg') ?? 0, 'kg')} i ${formatQuantity(number(params, 'cargoVolumeM3') ?? 0, 'm³')}`
  return (
    `We flocie nie ma pojazdu typu ${type}, który przewiezie ${cargo}. ` +
    `Największe możliwości pojazdów tego typu: ładowność ${formatQuantity(maxCapacityKg, 'kg')}, ` +
    `objętość ${formatQuantity(maxVolumeM3, 'm³')}.`
  )
}

const messages: Record<string, (params: Params) => string> = {
  LOCATION_LOCKED_DURING_ORDER: (p) =>
    `${text(p, 'driverName')} realizuje teraz zlecenie — położenie zapisuje symulator, więc nie można go zmienić ręcznie.`,
  DRIVER_HAS_ACTIVE_ORDERS: (p) =>
    `Nie można usunąć kierowcy ${text(p, 'driverName')}: ma aktywne zlecenie (przydzielone lub w realizacji).`,
  DRIVER_HAS_ORDER_HISTORY: (p) =>
    `Nie można usunąć kierowcy ${text(p, 'driverName')}: ma historię zleceń. Zmień jego status na „Poza służbą”.`,
  DRIVER_ALREADY_HAS_VEHICLE: (p) =>
    `${text(p, 'driverName')} prowadzi już pojazd ${text(p, 'registrationNumber')}. Kierowca może mieć tylko jeden pojazd.`,
  REGISTRATION_NUMBER_TAKEN: (p) => `Pojazd o numerze ${text(p, 'registrationNumber')} już istnieje.`,
  NO_ROUTE_FOR_VEHICLE: (p) =>
    `Brak trasy z ${text(p, 'from')} do ${text(p, 'to')} dla pojazdu ${text(p, 'registrationNumber')} ` +
    `(wysokość ${formatDecimal(number(p, 'heightM') ?? 0, 1)} m, masa ${formatDecimal(number(p, 'weightT') ?? 0, 1)} t): ` +
    (p.avoidTolls === true
      ? 'po drodze są ograniczenia wysokości lub masy albo drogi płatne, które wykluczono.'
      : 'po drodze są ograniczenia wysokości lub masy.'),
  ORDER_NOT_NEW: (p) =>
    `Przydział można uruchomić tylko dla zleceń „Nowe” — to zlecenie ma status „${orderStatus(p)}”.`,
  ORDER_NOT_EDITABLE: (p) =>
    `Edytować można tylko zlecenia „Nowe” — to zlecenie ma status „${orderStatus(p)}”.`,
  ORDER_NOT_CANCELLABLE: (p) =>
    `Anulować można tylko zlecenia „Nowe” i „Przydzielone” — to zlecenie ma status „${orderStatus(p)}”.`,
  SAME_LOADING_AND_UNLOADING: () => 'Miejsce załadunku i rozładunku muszą być różne.',
  LOADING_DEADLINE_NOT_IN_FUTURE: () => 'Termin załadunku musi być w przyszłości.',
  DELIVERY_NOT_AFTER_LOADING: () => 'Termin rozładunku musi być późniejszy niż termin załadunku.',
  NO_VEHICLE_FOR_CARGO: noVehicleForCargo,
  VEHICLE_HAS_OTHER_DRIVER: (p) =>
    `Pojazd ${text(p, 'registrationNumber')} prowadzi już ${text(p, 'driverName')}. Wybierz wolny pojazd.`,
  CLOSURE_END_NOT_AFTER_START: (p) =>
    `Koniec zamknięcia (${formatDateTime(text(p, 'endAt'))}) musi być później niż początek (${formatDateTime(text(p, 'startAt'))}).`,
  VEHICLE_LOCKED_DURING_ORDER: (p) =>
    `${text(p, 'driverName')} realizuje teraz zlecenie — przypisanie kierowcy do pojazdu można zmienić dopiero po jego zakończeniu.`,
  LOADING_DEADLINE_PASSED: (p) =>
    `Termin załadunku (${formatDateTime(text(p, 'loadingDeadline'))}) już minął — żaden kierowca nie zdąży. ` +
    'Utwórz nowe zlecenie z aktualnymi terminami.',
}

export function conflictMessage(code: string | undefined, params: Params | undefined): string | null {
  if (code === undefined) {
    return null
  }
  const build = messages[code]
  return build === undefined ? null : build(params ?? {})
}
