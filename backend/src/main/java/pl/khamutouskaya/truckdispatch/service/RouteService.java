package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pl.khamutouskaya.truckdispatch.algorithm.graph.DijkstraRouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.FirstMile;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.algorithm.graph.Route;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.VehicleProfile;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RouteService {

    private final RoadGraphService roadGraphService;

    private final RouteFinder routeFinder = new DijkstraRouteFinder();

    public Optional<Route> routeFromPosition(double lat, double lon, long targetNodeId, VehicleProfile vehicle) {
        RoadGraph graph = roadGraphService.graph();
        Map<Long, Double> sources = FirstMile.startNodes(graph, lat, lon, FirstMile.NEAREST_NODE_COUNT);
        return routeFinder.findRoute(graph, sources, targetNodeId, vehicle);
    }

    public Optional<Route> routeBetweenNodes(long fromNodeId, long toNodeId, VehicleProfile vehicle) {
        return routeFinder.findRoute(roadGraphService.graph(), fromNodeId, toNodeId, vehicle);
    }
}
