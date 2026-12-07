package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

public record GraphEdge(
        long id,
        long fromId,
        long toId,
        double distanceKm,
        RoadType roadType,
        Terrain terrain,
        Double maxWeightT,
        Double maxHeightM,
        double delayFactor,
        boolean toll
) {
}
