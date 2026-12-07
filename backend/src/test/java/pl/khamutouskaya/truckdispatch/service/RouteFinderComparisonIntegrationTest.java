package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import pl.khamutouskaya.truckdispatch.algorithm.graph.AStarRouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.DijkstraRouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphNode;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.algorithm.graph.Route;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.algorithm.graph.VehicleProfile;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

@SpringBootTest
class RouteFinderComparisonIntegrationTest {

    @Autowired
    private RoadGraphService roadGraphService;

    @Test
    void aStarFindsSameOptimumAsDijkstraInBothModesAndSettlesFewerNodes() {
        RoadGraph graph = roadGraphService.graph();
        DijkstraRouteFinder dijkstra = new DijkstraRouteFinder();
        AStarRouteFinder aStar = new AStarRouteFinder();
        List<VehicleProfile> vehicles = List.of(
                VehicleProfile.empty(4.0, 14000),
                VehicleProfile.loaded(3.4, 7500, 5000));

        for (RouteMode mode : RouteMode.values()) {
        for (VehicleProfile vehicle : vehicles) {
            long dijkstraSettled = 0, aStarSettled = 0;
            int pairs = 0;
            for (GraphNode from : graph.nodes()) {
                for (GraphNode to : graph.nodes()) {
                    if (from.id() == to.id()) {
                        continue;
                    }
                    Optional<Route> d = dijkstra.findRoute(graph, from.id(), to.id(), vehicle, mode);
                    Optional<Route> a = aStar.findRoute(graph, from.id(), to.id(), vehicle, mode);

                    assertThat(a.isPresent()).isEqualTo(d.isPresent());
                    if (d.isPresent()) {
                        if (mode == RouteMode.FASTEST) {
                            assertThat(a.get().totalTimeMin()).isCloseTo(d.get().totalTimeMin(), within(1e-9));
                        } else {
                            assertThat(a.get().distanceKm()).isCloseTo(d.get().distanceKm(), within(1e-9));
                        }
                        dijkstraSettled += d.get().settledNodeCount();
                        aStarSettled += a.get().settledNodeCount();
                    }
                    pairs++;
                }
            }
            System.out.printf("%s %s: %d pairs, settled nodes Dijkstra=%d, A*=%d (%.1f%%)%n",
                    mode, vehicle, pairs, dijkstraSettled, aStarSettled, 100.0 * aStarSettled / dijkstraSettled);
            assertThat(aStarSettled).isLessThan(dijkstraSettled);
        }
        }
    }
}
