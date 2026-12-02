package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.List;

public record Route(
        long startNodeId,
        long targetNodeId,
        double startOffsetMin,
        List<GraphEdge> edges,
        List<Double> edgeEntryMin,
        double distanceKm,
        double totalTimeMin,
        int settledNodeCount
) {
    public Route {
        edges = List.copyOf(edges);
        edgeEntryMin = List.copyOf(edgeEntryMin);
    }

    public double graphTimeMin() {
        return totalTimeMin - startOffsetMin;
    }
}
