package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

public final class EdgeTimeCalculator {

    private static final double MINUTES_PER_HOUR = 60.0;

    public static final double TRUCK_LIMIT_MOTORWAY_KMH = 80;
    public static final double TRUCK_LIMIT_EXPRESSWAY_KMH = 80;
    public static final double TRUCK_LIMIT_OTHER_ROAD_KMH = 70;

    private EdgeTimeCalculator() {
    }

    public static double baseSpeedKmh(RoadType roadType) {
        return switch (roadType) {
            case MOTORWAY -> TRUCK_LIMIT_MOTORWAY_KMH;
            case EXPRESSWAY -> TRUCK_LIMIT_EXPRESSWAY_KMH;
            case NATIONAL, REGIONAL, LOCAL -> TRUCK_LIMIT_OTHER_ROAD_KMH;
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
        return effectiveSpeedKmh(edge.roadType(), edge.terrain(), vehicle.loaded());
    }

    public static double effectiveSpeedKmh(RoadType roadType, Terrain terrain, boolean loaded) {
        return baseSpeedKmh(roadType) * terrainFactor(terrain, loaded);
    }

    public static double travelTimeMin(GraphEdge edge, VehicleProfile vehicle) {
        return baseTravelTimeMin(edge, vehicle) * edge.delayFactor();
    }

    public static double baseTravelTimeMin(GraphEdge edge, VehicleProfile vehicle) {
        return baseTravelTimeMin(edge.distanceKm(), edge.roadType(), edge.terrain(), vehicle.loaded());
    }

    public static double baseTravelTimeMin(double distanceKm, RoadType roadType, Terrain terrain, boolean loaded) {
        return distanceKm / effectiveSpeedKmh(roadType, terrain, loaded) * MINUTES_PER_HOUR;
    }

    public static boolean isClosedFor(GraphEdge edge, VehicleProfile vehicle) {
        boolean tooHigh = edge.maxHeightM() != null && vehicle.heightM() > edge.maxHeightM();
        boolean tooHeavy = edge.maxWeightT() != null && vehicle.totalWeightT() > edge.maxWeightT();
        return tooHigh || tooHeavy;
    }
}
