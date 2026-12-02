package pl.khamutouskaya.truckdispatch.dto;

import java.time.LocalDateTime;

public record AssignmentWeightsResponse(
        Weights current,
        Weights defaults,
        boolean isDefault,
        LocalDateTime updatedAt
) {

    public record Weights(
            double distanceToLoading,
            double timeToLoading,
            double remainingDrivingToday,
            double stopCount,
            double vehicleUtilization
    ) {
    }
}
