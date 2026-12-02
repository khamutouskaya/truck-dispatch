package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeSimulation;

public record Candidate(
        long driverId,
        String driverName,
        int vehicleCapacityKg,
        double distanceToLoadingKm,
        WorkTimeSimulation simulation
) {
    public Candidate {
        if (vehicleCapacityKg <= 0) {
            throw new IllegalArgumentException("Vehicle capacity must be positive");
        }
        if (distanceToLoadingKm < 0) {
            throw new IllegalArgumentException("Distance must be non-negative");
        }
    }
}
