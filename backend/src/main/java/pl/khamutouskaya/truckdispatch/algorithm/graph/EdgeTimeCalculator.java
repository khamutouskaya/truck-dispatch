package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.SurfaceQuality;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

public final class EdgeTimeCalculator {

    private static final double MINUTES_PER_HOUR = 60.0;

    private EdgeTimeCalculator() {
    }

    public static double baseSpeedKmh(RoadType roadType) {
        return switch (roadType) {
            case MOTORWAY -> 80;
            case EXPRESSWAY -> 75;
            case NATIONAL -> 65;
            case REGIONAL -> 55;
            case LOCAL -> 45;
        };
    }

    public static double surfaceFactor(SurfaceQuality surfaceQuality) {
        return switch (surfaceQuality) {
            case GOOD -> 1.0;
            case AVERAGE -> 0.85;
            case POOR -> 0.7;
        };
    }

    public static double terrainFactor(Terrain terrain, boolean loaded) {
        return switch (terrain) {
            case FLAT -> 1.0;
            case HILLY -> loaded ? 0.85 : 0.9;
            case MOUNTAIN -> loaded ? 0.65 : 0.75;
        };
    }

    public static double effectiveSpeedKmh(GraphEdge edge, VehicleProfile vehicle) {
        return baseSpeedKmh(edge.roadType())
                * surfaceFactor(edge.surfaceQuality())
                * terrainFactor(edge.terrain(), vehicle.loaded());
    }

    public static double travelTimeMin(GraphEdge edge, VehicleProfile vehicle) {
        return baseTravelTimeMin(edge, vehicle) * edge.delayFactor();
    }

    public static double baseTravelTimeMin(GraphEdge edge, VehicleProfile vehicle) {
        return baseTravelTimeMin(edge.distanceKm(), edge.roadType(), edge.surfaceQuality(), edge.terrain(),
                vehicle.loaded());
    }

    public static double baseTravelTimeMin(double distanceKm, RoadType roadType, SurfaceQuality surfaceQuality,
                                           Terrain terrain, boolean loaded) {
        double speedKmh = baseSpeedKmh(roadType) * surfaceFactor(surfaceQuality) * terrainFactor(terrain, loaded);
        return distanceKm / speedKmh * MINUTES_PER_HOUR;
    }

    public static boolean isClosedFor(GraphEdge edge, VehicleProfile vehicle) {
        boolean tooHigh = edge.maxHeightM() != null && vehicle.heightM() > edge.maxHeightM();
        boolean tooHeavy = edge.maxWeightT() != null && vehicle.totalWeightT() > edge.maxWeightT();
        return tooHigh || tooHeavy;
    }
}
