package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.SurfaceQuality;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

import java.util.List;

public record RoadEdgeResponse(
        long id,
        long fromNodeId,
        String fromNodeName,
        long toNodeId,
        String toNodeName,
        double distanceKm,
        RoadType roadType,
        SurfaceQuality surfaceQuality,
        Terrain terrain,
        Double maxWeightT,
        Double maxHeightM,
        double baseTimeEmptyMin,
        double baseTimeLoadedMin,
        double delayFactor,
        List<double[]> geometryLatLon
) {
}
