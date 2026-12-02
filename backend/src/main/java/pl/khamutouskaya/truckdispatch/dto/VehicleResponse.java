package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;

import java.time.LocalDate;

public record VehicleResponse(
        Long id,
        String registrationNumber,
        VehicleType type,
        int capacityKg,
        double volumeM3,
        double heightM,
        int emptyWeightKg,
        Long driverId,
        String driverName,
        String vin,
        String brand,
        String model,
        Integer productionYear,
        LocalDate inspectionValidUntil,
        LocalDate insuranceValidUntil,
        LocalDate tachographValidUntil,
        Integer mileageKm,
        LocalDate nextServiceDate,
        String notes
) {
    public static VehicleResponse from(Vehicle vehicle) {
        Driver driver = vehicle.getDriver();
        return new VehicleResponse(
                vehicle.getId(),
                vehicle.getRegistrationNumber(),
                vehicle.getType(),
                vehicle.getCapacityKg(),
                vehicle.getVolumeM3(),
                vehicle.getHeightM(),
                vehicle.getEmptyWeightKg(),
                driver == null ? null : driver.getId(),
                driver == null ? null : driver.getFullName(),
                vehicle.getVin(),
                vehicle.getBrand(),
                vehicle.getModel(),
                vehicle.getProductionYear(),
                vehicle.getInspectionValidUntil(),
                vehicle.getInsuranceValidUntil(),
                vehicle.getTachographValidUntil(),
                vehicle.getMileageKm(),
                vehicle.getNextServiceDate(),
                vehicle.getNotes()
        );
    }
}
