package pl.khamutouskaya.truckdispatch.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;

import java.time.LocalDate;

public record VehicleRequest(
        @NotBlank(message = "Registration number is required")
        @Size(max = 15, message = "Registration number must be at most 15 characters")
        @Pattern(regexp = "^[A-Z]{2,3} [A-Z0-9]{4,5}$",
                message = "Registration number must look like 'WX 12345'")
        String registrationNumber,

        @NotNull(message = "Vehicle type is required")
        VehicleType type,

        @NotNull(message = "Capacity is required")
        @Positive(message = "Capacity must be positive")
        Integer capacityKg,

        @NotNull(message = "Volume is required")
        @Positive(message = "Volume must be positive")
        Double volumeM3,

        @NotNull(message = "Height is required")
        @Positive(message = "Height must be positive")
        Double heightM,

        @NotNull(message = "Empty weight is required")
        @Positive(message = "Empty weight must be positive")
        Integer emptyWeightKg,

        Long driverId,

        @Pattern(regexp = "^[A-HJ-NPR-Z0-9]{17}$", message = "VIN must have 17 characters (letters without I, O, Q and digits)")
        String vin,

        @Size(max = 50, message = "Brand must be at most 50 characters")
        String brand,

        @Size(max = 50, message = "Model must be at most 50 characters")
        String model,

        @Min(value = 1950, message = "Production year must be 1950 or later")
        @Max(value = 2100, message = "Production year must be 2100 or earlier")
        Integer productionYear,

        LocalDate inspectionValidUntil,

        LocalDate insuranceValidUntil,

        LocalDate tachographValidUntil,

        @PositiveOrZero(message = "Mileage must not be negative")
        Integer mileageKm,

        LocalDate nextServiceDate,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {
}
