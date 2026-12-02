import type { DriverOption, Vehicle } from './types.ts'

export interface DriverChoice extends DriverOption {
  takenBy: string | null
}

export function driverChoices(
  drivers: DriverOption[],
  vehicles: Vehicle[],
  editedVehicleId: number | null,
): DriverChoice[] {
  const vehicleByDriver = new Map<number, string>()
  for (const vehicle of vehicles) {
    if (vehicle.driverId !== null && vehicle.id !== editedVehicleId) {
      vehicleByDriver.set(vehicle.driverId, vehicle.registrationNumber)
    }
  }
  return drivers
    .map((driver) => ({ ...driver, takenBy: vehicleByDriver.get(driver.id) ?? null }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'))
}
