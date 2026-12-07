package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class FirstMile {

    public static final double ROAD_FACTOR = 1.3;
    public static final double SPEED_KMH = 50.0;
    public static final int NEAREST_NODE_COUNT = 3;

    private FirstMile() {
    }

    public static double roadKm(double straightKm) {
        return straightKm * ROAD_FACTOR;
    }

    public static double timeMin(double straightKm) {
        return roadKm(straightKm) / SPEED_KMH * 60.0;
    }

    public static Map<Long, RouteStart> startNodes(RoadGraph graph, double lat, double lon, int count) {
        if (count <= 0) {
            throw new IllegalArgumentException("Node count must be positive");
        }
        if (graph.nodeCount() == 0) {
            throw new IllegalArgumentException("Graph has no nodes");
        }
        List<GraphNode> nearest = graph.nodes().stream()
                .sorted(Comparator.comparingDouble((GraphNode n) -> GeoDistance.haversineKm(lat, lon, n.lat(), n.lon()))
                        .thenComparingLong(GraphNode::id))
                .limit(count)
                .toList();

        Map<Long, RouteStart> sources = new LinkedHashMap<>();
        for (GraphNode node : nearest) {
            double straightKm = GeoDistance.haversineKm(lat, lon, node.lat(), node.lon());
            sources.put(node.id(), new RouteStart(roadKm(straightKm), timeMin(straightKm)));
        }
        return sources;
    }
}
