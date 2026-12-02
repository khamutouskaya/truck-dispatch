package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.util.Map;
import java.util.Optional;

public interface RouteFinder {

    Optional<Route> findRoute(RoadGraph graph, Map<Long, Double> sources, long target, VehicleProfile vehicle);

    default Optional<Route> findRoute(RoadGraph graph, long source, long target, VehicleProfile vehicle) {
        return findRoute(graph, Map.of(source, 0.0), target, vehicle);
    }
}
