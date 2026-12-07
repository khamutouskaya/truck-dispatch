package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pl.khamutouskaya.truckdispatch.algorithm.graph.ClosureSchedule;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.algorithm.graph.Route;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteOptions;
import pl.khamutouskaya.truckdispatch.algorithm.graph.VehicleProfile;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.dto.TollComparisonResponse;
import pl.khamutouskaya.truckdispatch.dto.TollComparisonResponse.RouteVariant;
import pl.khamutouskaya.truckdispatch.exception.ConflictException;
import pl.khamutouskaya.truckdispatch.exception.ErrorCode;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TollComparisonService {

    public static final double REFERENCE_HEIGHT_M = 4.0;
    public static final int REFERENCE_EMPTY_WEIGHT_KG = 14_000;

    private final RoadGraphService roadGraphService;
    private final RouteService routeService;
    private final RoadClosureService roadClosureService;

    public TollComparisonResponse compare(long loadingNodeId, long unloadingNodeId, int cargoWeightKg,
                                          RouteMode routeMode) {
        RoadGraph graph = roadGraphService.graph();
        requireNode(graph, loadingNodeId);
        requireNode(graph, unloadingNodeId);
        if (loadingNodeId == unloadingNodeId) {
            throw new ConflictException(ErrorCode.SAME_LOADING_AND_UNLOADING,
                    "Loading and unloading node must be different");
        }
        VehicleProfile truck = VehicleProfile.loaded(REFERENCE_HEIGHT_M, REFERENCE_EMPTY_WEIGHT_KG, cargoWeightKg);
        ClosureSchedule closures = roadClosureService.schedule(LocalDateTime.now());

        Optional<RouteVariant> withTolls = routeService
                .routeBetweenNodes(loadingNodeId, unloadingNodeId, truck, new RouteOptions(routeMode, false, closures))
                .map(route -> variant(graph, route));
        Optional<RouteVariant> withoutTolls = routeService
                .routeBetweenNodes(loadingNodeId, unloadingNodeId, truck, new RouteOptions(routeMode, true, closures))
                .map(route -> variant(graph, route));

        Double extraKm = null;
        Double extraMin = null;
        Double extraPct = null;
        if (withTolls.isPresent() && withoutTolls.isPresent()) {
            extraKm = withoutTolls.get().distanceKm() - withTolls.get().distanceKm();
            extraMin = withoutTolls.get().timeMin() - withTolls.get().timeMin();
            extraPct = 100.0 * extraKm / withTolls.get().distanceKm();
        }
        return new TollComparisonResponse(routeMode, withTolls.orElse(null), withoutTolls.orElse(null),
                extraKm, extraMin, extraPct);
    }

    private static RouteVariant variant(RoadGraph graph, Route route) {
        List<String> names = new ArrayList<>();
        names.add(graph.node(route.startNodeId()).name());
        double tollKm = 0;
        for (GraphEdge edge : route.edges()) {
            names.add(graph.node(edge.toId()).name());
            if (edge.toll()) {
                tollKm += edge.distanceKm();
            }
        }
        return new RouteVariant(route.distanceKm(), route.totalTimeMin(), tollKm, names);
    }

    private static void requireNode(RoadGraph graph, long nodeId) {
        if (!graph.containsNode(nodeId)) {
            throw new NotFoundException("Road node", nodeId);
        }
    }
}
