package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.PriorityQueue;
import java.util.Set;

public final class AStarRouteFinder implements RouteFinder {

    private record QueueEntry(long nodeId, double cost, double priority) {
    }

    @Override
    public Optional<Route> findRoute(RoadGraph graph, Map<Long, RouteStart> sources, long target,
                                     VehicleProfile vehicle, RouteOptions options) {
        DijkstraRouteFinder.validate(graph, sources, target);

        GraphNode targetNode = graph.node(target);
        double maxStraightKmPerCost = maxStraightKmPerCost(graph, vehicle, options);

        Map<Long, Double> bestCost = new HashMap<>();
        Map<Long, Double> timeAt = new HashMap<>();
        Map<Long, GraphEdge> previousEdge = new HashMap<>();
        Set<Long> settled = new HashSet<>();
        PriorityQueue<QueueEntry> queue = new PriorityQueue<>(Comparator.comparingDouble(QueueEntry::priority));

        sources.forEach((nodeId, start) -> {
            double cost = options.startCost(start);
            bestCost.put(nodeId, cost);
            timeAt.put(nodeId, start.offsetMin());
            queue.add(new QueueEntry(nodeId, cost,
                    cost + heuristic(graph.node(nodeId), targetNode, maxStraightKmPerCost)));
        });

        while (!queue.isEmpty()) {
            QueueEntry entry = queue.poll();
            long current = entry.nodeId();
            if (entry.cost() > bestCost.get(current)) {
                continue;
            }
            settled.add(current);
            if (current == target) {
                return Optional.of(DijkstraRouteFinder.buildRoute(sources, target, timeAt, previousEdge,
                        settled.size()));
            }

            for (GraphEdge edge : graph.outgoingEdges(current)) {
                if (!options.isUsable(edge, vehicle) || settled.contains(edge.toId())) {
                    continue;
                }
                OptionalDouble edgeTimeMin = options.travelTimeAt(edge, vehicle, timeAt.get(current));
                if (edgeTimeMin.isEmpty()) {
                    continue;
                }
                double candidate = bestCost.get(current) + options.cost(edge, edgeTimeMin.getAsDouble());
                Double known = bestCost.get(edge.toId());
                if (known == null || candidate < known) {
                    bestCost.put(edge.toId(), candidate);
                    timeAt.put(edge.toId(), timeAt.get(current) + edgeTimeMin.getAsDouble());
                    previousEdge.put(edge.toId(), edge);
                    double h = heuristic(graph.node(edge.toId()), targetNode, maxStraightKmPerCost);
                    queue.add(new QueueEntry(edge.toId(), candidate, candidate + h));
                }
            }
        }
        return Optional.empty();
    }

    static double heuristic(GraphNode node, GraphNode target, double maxStraightKmPerCost) {
        if (maxStraightKmPerCost <= 0) {
            return 0;
        }
        return GeoDistance.haversineKm(node, target) / maxStraightKmPerCost;
    }

    static double maxStraightKmPerCost(RoadGraph graph, VehicleProfile vehicle, RouteOptions options) {
        double max = 0;
        for (GraphNode node : graph.nodes()) {
            for (GraphEdge edge : graph.outgoingEdges(node.id())) {
                double straightKm = GeoDistance.haversineKm(graph.node(edge.fromId()), graph.node(edge.toId()));
                max = Math.max(max, straightKm / options.edgeCost(edge, vehicle));
            }
        }
        return max;
    }
}
