package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.PriorityQueue;
import java.util.Set;

public final class DijkstraRouteFinder implements RouteFinder {

    private record QueueEntry(long nodeId, double cost) {
    }

    @Override
    public Optional<Route> findRoute(RoadGraph graph, Map<Long, RouteStart> sources, long target,
                                     VehicleProfile vehicle, RouteOptions options) {
        validate(graph, sources, target);

        Map<Long, Double> bestCost = new HashMap<>();
        Map<Long, Double> timeAt = new HashMap<>();
        Map<Long, GraphEdge> previousEdge = new HashMap<>();
        Set<Long> settled = new HashSet<>();
        PriorityQueue<QueueEntry> queue = new PriorityQueue<>(Comparator.comparingDouble(QueueEntry::cost));

        sources.forEach((nodeId, start) -> {
            double cost = options.startCost(start);
            bestCost.put(nodeId, cost);
            timeAt.put(nodeId, start.offsetMin());
            queue.add(new QueueEntry(nodeId, cost));
        });

        while (!queue.isEmpty()) {
            QueueEntry entry = queue.poll();
            long current = entry.nodeId();
            if (entry.cost() > bestCost.get(current)) {
                continue;
            }
            settled.add(current);
            if (current == target) {
                return Optional.of(buildRoute(sources, target, timeAt, previousEdge, settled.size()));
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
                    queue.add(new QueueEntry(edge.toId(), candidate));
                }
            }
        }
        return Optional.empty();
    }

    static Route buildRoute(Map<Long, RouteStart> sources, long target, Map<Long, Double> timeAt,
                            Map<Long, GraphEdge> previousEdge, int settledCount) {
        List<GraphEdge> edges = new ArrayList<>();
        long node = target;
        while (previousEdge.containsKey(node)) {
            GraphEdge edge = previousEdge.get(node);
            edges.add(edge);
            node = edge.fromId();
        }
        Collections.reverse(edges);
        long start = node;

        List<Double> entryMin = new ArrayList<>(edges.size());
        double distanceKm = 0;
        for (GraphEdge edge : edges) {
            entryMin.add(timeAt.get(edge.fromId()));
            distanceKm += edge.distanceKm();
        }
        return new Route(start, target, sources.get(start).offsetMin(), edges, entryMin, distanceKm,
                timeAt.get(target), settledCount);
    }

    static void validate(RoadGraph graph, Map<Long, RouteStart> sources, long target) {
        if (sources.isEmpty()) {
            throw new IllegalArgumentException("At least one source node is required");
        }
        sources.forEach((nodeId, start) -> {
            graph.node(nodeId);
            if (start == null) {
                throw new IllegalArgumentException("Start offset for node " + nodeId + " is required");
            }
        });
        graph.node(target);
    }
}
