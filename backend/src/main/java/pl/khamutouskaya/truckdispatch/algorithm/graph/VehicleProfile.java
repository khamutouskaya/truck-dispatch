package pl.khamutouskaya.truckdispatch.algorithm.graph;

public record VehicleProfile(double heightM, double totalWeightT, boolean loaded) {

    public VehicleProfile {
        if (heightM <= 0 || totalWeightT <= 0) {
            throw new IllegalArgumentException("Vehicle height and weight must be positive");
        }
    }

    public static VehicleProfile empty(double heightM, int emptyWeightKg) {
        return new VehicleProfile(heightM, emptyWeightKg / 1000.0, false);
    }

    public static VehicleProfile loaded(double heightM, int emptyWeightKg, int cargoWeightKg) {
        return new VehicleProfile(heightM, (emptyWeightKg + cargoWeightKg) / 1000.0, true);
    }
}
