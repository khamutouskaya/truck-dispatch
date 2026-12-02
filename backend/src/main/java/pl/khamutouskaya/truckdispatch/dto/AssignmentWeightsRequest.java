package pl.khamutouskaya.truckdispatch.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record AssignmentWeightsRequest(
        @NotNull @DecimalMin(value = "0.0", message = "Weight must be between 0 and 1")
        @DecimalMax(value = "1.0", message = "Weight must be between 0 and 1")
        Double distanceToLoading,

        @NotNull @DecimalMin(value = "0.0", message = "Weight must be between 0 and 1")
        @DecimalMax(value = "1.0", message = "Weight must be between 0 and 1")
        Double timeToLoading,

        @NotNull @DecimalMin(value = "0.0", message = "Weight must be between 0 and 1")
        @DecimalMax(value = "1.0", message = "Weight must be between 0 and 1")
        Double remainingDrivingToday,

        @NotNull @DecimalMin(value = "0.0", message = "Weight must be between 0 and 1")
        @DecimalMax(value = "1.0", message = "Weight must be between 0 and 1")
        Double stopCount,

        @NotNull @DecimalMin(value = "0.0", message = "Weight must be between 0 and 1")
        @DecimalMax(value = "1.0", message = "Weight must be between 0 and 1")
        Double vehicleUtilization
) {

    private static final double SUM_TOLERANCE = 1e-6;

    @AssertTrue(message = "Weights must sum to 1")
    public boolean isSumOne() {
        if (distanceToLoading == null || timeToLoading == null || remainingDrivingToday == null
                || stopCount == null || vehicleUtilization == null) {
            return true;
        }
        double sum = distanceToLoading + timeToLoading + remainingDrivingToday + stopCount + vehicleUtilization;
        return Math.abs(sum - 1.0) <= SUM_TOLERANCE;
    }
}
