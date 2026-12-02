package pl.khamutouskaya.truckdispatch.algorithm.simulation;

import java.util.List;

public record PlannedEdge(int seq, long edgeId, double baseTimeMin, List<GeoPoint> geometry) {

    public PlannedEdge {
        if (baseTimeMin <= 0) {
            throw new IllegalArgumentException("Base time must be positive");
        }
        if (geometry.size() < 2) {
            throw new IllegalArgumentException("Edge geometry needs at least 2 points");
        }
        geometry = List.copyOf(geometry);
    }
}
