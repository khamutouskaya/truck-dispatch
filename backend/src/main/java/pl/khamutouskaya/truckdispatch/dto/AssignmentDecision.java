package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.algorithm.assignment.RejectionReason;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record AssignmentDecision(
        Long orderId,
        LocalDateTime evaluatedAt,
        Long assignedDriverId,
        List<CriterionInfo> criteria,
        RouteMode routeMode,
        Boolean avoidTolls,
        List<RankedCandidate> ranking,
        List<RejectedDriver> rejected
) {

    public record CriterionInfo(String name, double weight, boolean higherIsBetter) {
    }

    public record CriterionValue(double raw, double normalized, double weighted) {
    }

    public record RankedCandidate(
            int rank,
            long driverId,
            String driverName,
            String vehicleRegistration,
            double score,
            boolean assigned,
            Map<String, CriterionValue> values,
            TripSummary trip
    ) {
    }

    public record TripSummary(
            double distanceToLoadingKm,
            double firstMileKm,
            double loadedDistanceKm,
            double emptyDrivingMin,
            double loadedDrivingMin,
            LocalDateTime arrivalAtLoading,
            LocalDateTime finish,
            int breakCount,
            int restCount,
            Integer extensionCount,
            double remainingDrivingTodayMin
    ) {
    }

    public record RejectedDriver(long driverId, String driverName, String vehicleRegistration, RejectionReason reason,
                                 List<RejectionReason> reasons) {

        public RejectedDriver {
            reasons = reasons == null || reasons.isEmpty() ? List.of(reason) : List.copyOf(reasons);
        }

        public RejectedDriver(long driverId, String driverName, String vehicleRegistration,
                              List<RejectionReason> reasons) {
            this(driverId, driverName, vehicleRegistration, reasons.getFirst(), reasons);
        }
    }
}
