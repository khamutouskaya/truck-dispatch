import type { Role } from '@/features/auth/model/types.ts'
import { paths } from '@/shared/config/paths.ts'

export interface NavItem {
  to: string
  label: string
}

const mapItem: NavItem = { to: paths.map, label: 'Mapa' }

export const navItemsByRole: Record<Role, NavItem[]> = {
  DISPATCHER: [
    { to: paths.orders, label: 'Zlecenia' },
    { to: paths.drivers, label: 'Kierowcy' },
    { to: paths.vehicles, label: 'Pojazdy' },
    mapItem,
    { to: paths.weights, label: 'Wagi' },
  ],
  DRIVER: [{ to: paths.driverPanel, label: 'Moje zlecenia' }, mapItem],
}
