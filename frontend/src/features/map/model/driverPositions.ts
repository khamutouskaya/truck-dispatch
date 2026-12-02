import type { LatLon, MapDriver, MapVehicle } from './types.ts'

export interface DriverPosition {
  driver: MapDriver
  position: LatLon
  vehicleRegistration: string | null
}

export function driverPositions(drivers: MapDriver[], vehicles: MapVehicle[]): DriverPosition[] {
  const registrationByDriverId = new Map<number, string>()
  for (const vehicle of vehicles) {
    if (vehicle.driverId !== null) {
      registrationByDriverId.set(vehicle.driverId, vehicle.registrationNumber)
    }
  }
  const result: DriverPosition[] = []
  for (const driver of drivers) {
    if (driver.currentLat !== null && driver.currentLon !== null) {
      result.push({
        driver,
        position: [driver.currentLat, driver.currentLon],
        vehicleRegistration: registrationByDriverId.get(driver.id) ?? null,
      })
    }
  }
  return result
}
