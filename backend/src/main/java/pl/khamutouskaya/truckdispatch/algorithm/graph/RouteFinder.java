package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RouteMode;

import java.util.Map;
import java.util.Optional;

public interface RouteFinder {

    Optional<Route> findRoute(RoadGraph graph, Map<Long, RouteStart> sources, long target, VehicleProfile vehicle,
                              RouteOptions options);

    default Optional<Route> findRoute(RoadGraph graph, Map<Long, RouteStart> sources, long target,
                                      VehicleProfile vehicle, RouteMode mode) {
        return findRoute(graph, sources, target, vehicle, RouteOptions.of(mode));
    }

    default Optional<Route> findRoute(RoadGraph graph, long source, long target, VehicleProfile vehicle,
                                      RouteOptions options) {
        return findRoute(graph, Map.of(source, RouteStart.ZERO), target, vehicle, options);
    }

    default Optional<Route> findRoute(RoadGraph graph, long source, long target, VehicleProfile vehicle,
                                      RouteMode mode) {
        return findRoute(graph, source, target, vehicle, RouteOptions.of(mode));
    }
}
