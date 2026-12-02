package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteAlgorithm;
import pl.khamutouskaya.truckdispatch.domain.RoadType;

import java.util.List;

public record RouteResponse(
        RouteAlgorithm algorithm,
        long vehicleId,
        boolean loaded,
        double totalTimeMin,
        double totalDistanceKm,
        int settledNodeCount,
        List<RouteNode> nodes,
        List<RouteEdge> edges,
        List<double[]> geometryLatLon
) {

    public record RouteNode(long id, String name, double lat, double lon) {
    }

    public record RouteEdge(long id, long fromNodeId, long toNodeId, double distanceKm, double timeMin,
                            RoadType roadType, double delayFactor) {
    }
}
