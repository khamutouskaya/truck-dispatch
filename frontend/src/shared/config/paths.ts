export const paths = {
  home: '/',
  login: '/logowanie',
  orders: '/zlecenia',
  orderDetails: '/zlecenia/:orderId',
  drivers: '/kierowcy',
  driverDetails: '/kierowcy/:driverId',
  vehicles: '/pojazdy',
  vehicleDetails: '/pojazdy/:vehicleId',
  map: '/mapa',
  weights: '/wagi',
  driverPanel: '/panel-kierowcy',
} as const

export const MAP_ORDER_PARAM = 'zlecenie'

export function mapWithOrderPath(orderId: number): string {
  return `${paths.map}?${MAP_ORDER_PARAM}=${orderId}`
}

export function driverDetailsPath(driverId: number): string {
  return `${paths.drivers}/${driverId}`
}

export function vehicleDetailsPath(vehicleId: number): string {
  return `${paths.vehicles}/${vehicleId}`
}

export function orderDetailsPath(orderId: number): string {
  return `${paths.orders}/${orderId}`
}
