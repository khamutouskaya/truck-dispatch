package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.DriverStatus;
import pl.khamutouskaya.truckdispatch.domain.LocationSource;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record DriverResponse(
        Long id,
        String firstName,
        String lastName,
        String phone,
        DriverStatus status,
        Double currentLat,
        Double currentLon,
        LocalDateTime locationUpdatedAt,
        LocationSource locationSource,
        int drivingTimeTodayMin,
        int drivingTimeWeekMin,
        int continuousDrivingMin,
        int extendedDaysWeek,
        int drivingTimeLastWeekMin,
        LocalDate birthDate,
        String pesel,
        String idDocumentNumber,
        String address,
        String email,
        String licenseNumber,
        String licenseCategories,
        LocalDate licenseValidUntil,
        String driverCardNumber,
        LocalDate driverCardValidUntil,
        LocalDate medicalValidUntil,
        LocalDate qualificationValidUntil,
        boolean adr,
        LocalDate adrValidUntil,
        LocalDate hiredAt,
        String emergencyContactName,
        String emergencyContactPhone,
        String notes
) {
    public static DriverResponse from(Driver driver) {
        return new DriverResponse(
                driver.getId(),
                driver.getFirstName(),
                driver.getLastName(),
                driver.getPhone(),
                driver.getStatus(),
                driver.getCurrentLat(),
                driver.getCurrentLon(),
                driver.getLocationUpdatedAt(),
                driver.getLocationSource(),
                driver.getDrivingTimeTodayMin(),
                driver.getDrivingTimeWeekMin(),
                driver.getContinuousDrivingMin(),
                driver.getExtendedDaysWeek(),
                driver.getDrivingTimeLastWeekMin(),
                driver.getBirthDate(),
                driver.getPesel(),
                driver.getIdDocumentNumber(),
                driver.getAddress(),
                driver.getEmail(),
                driver.getLicenseNumber(),
                driver.getLicenseCategories(),
                driver.getLicenseValidUntil(),
                driver.getDriverCardNumber(),
                driver.getDriverCardValidUntil(),
                driver.getMedicalValidUntil(),
                driver.getQualificationValidUntil(),
                driver.isAdr(),
                driver.getAdrValidUntil(),
                driver.getHiredAt(),
                driver.getEmergencyContactName(),
                driver.getEmergencyContactPhone(),
                driver.getNotes()
        );
    }
}
