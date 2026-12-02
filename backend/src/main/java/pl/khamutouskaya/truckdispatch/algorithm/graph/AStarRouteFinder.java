package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.PriorityQueue;
import java.util.Set;

public final class AStarRouteFinder implements RouteFinder {

    private record QueueEntry(long nodeId, double timeMin, double priorityMin) {
    }

    @Override
    public Optional<Route> findRoute(RoadGraph graph, Map<Long, Double> sources, long target, VehicleProfile vehicle) {
        DijkstraRouteFinder.validate(graph, sources, target);

        GraphNode targetNode = graph.node(target);
        double maxSpeedKmPerMin = maxStraightLineSpeedKmPerMin(graph, vehicle);

        Map<Long, Double> bestTime = new HashMap<>();
        Map<Long, GraphEdge> previousEdge = new HashMap<>();
        Set<Long> settled = new HashSet<>();
        PriorityQueue<QueueEntry> queue = new PriorityQueue<>(Comparator.comparingDouble(QueueEntry::priorityMin));

        sources.forEach((nodeId, timeMin) -> {
            bestTime.put(nodeId, timeMin);
            queue.add(new QueueEntry(nodeId, timeMin, timeMin + heuristicMin(graph.node(nodeId), targetNode, maxSpeedKmPerMin)));
        });

        while (!queue.isEmpty()) {
            QueueEntry entry = queue.poll();
            long current = entry.nodeId();
            if (entry.timeMin() > bestTime.get(current)) {
                continue;
            }
            settled.add(current);
            if (current == target) {
                return Optional.of(DijkstraRouteFinder.buildRoute(sources, target, bestTime, previousEdge, settled.size()));
            }

            for (GraphEdge edge : graph.outgoingEdges(current)) {
                if (EdgeTimeCalculator.isClosedFor(edge, vehicle) || settled.contains(edge.toId())) {
                    continue;
                }
                double candidate = bestTime.get(current) + EdgeTimeCalculator.travelTimeMin(edge, vehicle);
                Double known = bestTime.get(edge.toId());
                if (known == null || candidate < known) {
                    bestTime.put(edge.toId(), candidate);
                    previousEdge.put(edge.toId(), edge);
                    double h = heuristicMin(graph.node(edge.toId()), targetNode, maxSpeedKmPerMin);
                    queue.add(new QueueEntry(edge.toId(), candidate, candidate + h));
                }
            }
        }
        return Optional.empty();
    }

    static double heuristicMin(GraphNode node, GraphNode target, double maxSpeedKmPerMin) {
        if (maxSpeedKmPerMin <= 0) {
            return 0;
        }
        return GeoDistance.haversineKm(node, target) / maxSpeedKmPerMin;
    }

    static double maxStraightLineSpeedKmPerMin(RoadGraph graph, VehicleProfile vehicle) {
        double max = 0;
        for (GraphNode node : graph.nodes()) {
            for (GraphEdge edge : graph.outgoingEdges(node.id())) {
                double straightKm = GeoDistance.haversineKm(graph.node(edge.fromId()), graph.node(edge.toId()));
                double speed = straightKm / EdgeTimeCalculator.travelTimeMin(edge, vehicle);
                max = Math.max(max, speed);
            }
        }
        return max;
    }
}
