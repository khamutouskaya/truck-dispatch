package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import org.junit.jupiter.api.Test;
import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class AStarRouteFinderTest extends RouteFinderContractTest {

    private static final double EPS = 1e-9;
    private static final VehicleProfile TRUCK = VehicleProfile.empty(4.0, 14000);

    @Override
    protected RouteFinder finder() {
        return new AStarRouteFinder();
    }

    private static GraphEdge motorway(long id, long from, long to, double km, double delayFactor) {
        return new GraphEdge(id, from, to, km, RoadType.MOTORWAY, Terrain.FLAT,
                null, null, delayFactor, false);
    }

    private static GraphNode node(long id, double lon) {
        return new GraphNode(id, "N" + id, 52.0, lon);
    }

    @Test
    void settlesFewerNodesThanDijkstraWhenGraphExtendsAwayFromTarget() {
        long w2 = 1, w1 = 2, c = 3, e1 = 4, t = 5;
        RoadGraph graph = new RoadGraph(
                List.of(node(w2, 19.0), node(w1, 19.5), node(c, 20.0), node(e1, 20.5), node(t, 21.0)),
                List.of(motorway(1, c, w1, 30, 1.0), motorway(2, w1, w2, 30, 1.0),
                        motorway(3, c, e1, 40, 1.0), motorway(4, e1, t, 40, 1.0)));

        Route dijkstra = new DijkstraRouteFinder().findRoute(graph, c, t, TRUCK, RouteMode.FASTEST).orElseThrow();
        Route aStar = new AStarRouteFinder().findRoute(graph, c, t, TRUCK, RouteMode.FASTEST).orElseThrow();

        assertThat(aStar.totalTimeMin()).isCloseTo(60.0, within(EPS));
        assertThat(dijkstra.totalTimeMin()).isCloseTo(60.0, within(EPS));
        assertThat(dijkstra.settledNodeCount()).isEqualTo(5);
        assertThat(aStar.settledNodeCount()).isEqualTo(3);
    }

    @Test
    void staysOptimalWhenLearnedDelayFactorMakesEdgeFasterThan80KmhInStraightLine() {
        long s = 1, a = 2, t = 3;
        RoadGraph graph = new RoadGraph(
                List.of(node(s, 20.0), node(a, 20.5), node(t, 21.0)),
                List.of(motorway(1, s, a, 35, 0.5), motorway(2, a, t, 35, 0.1), motorway(3, s, t, 70, 0.4)));

        double naiveHeuristicMin = GeoDistance.haversineKm(graph.node(a), graph.node(t)) / 80.0 * 60.0;
        assertThat(naiveHeuristicMin).isGreaterThan(2.625);

        Route route = new AStarRouteFinder().findRoute(graph, s, t, TRUCK, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(1L, 2L);
        assertThat(route.totalTimeMin()).isCloseTo(15.75, within(EPS));
    }

    @Test
    void heuristicNeverOverestimatesRemainingTime() {
        long s = 1, a = 2, t = 3;
        RoadGraph graph = new RoadGraph(
                List.of(node(s, 20.0), node(a, 20.5), node(t, 21.0)),
                List.of(motorway(1, s, a, 35, 0.5), motorway(2, a, t, 35, 0.1), motorway(3, s, t, 70, 0.4)));
        double vMax = AStarRouteFinder.maxStraightKmPerCost(graph, TRUCK, RouteOptions.of(RouteMode.FASTEST));
        DijkstraRouteFinder dijkstra = new DijkstraRouteFinder();

        for (GraphNode n : graph.nodes()) {
            double trueTimeMin = dijkstra.findRoute(graph, n.id(), t, TRUCK, RouteMode.FASTEST).orElseThrow().totalTimeMin();
            assertThat(AStarRouteFinder.heuristic(n, graph.node(t), vMax)).isLessThanOrEqualTo(trueTimeMin + EPS);
        }
    }

    @Test
    void shortestModeHeuristicNeverOverestimatesRemainingKm() {
        long s = 1, a = 2, t = 3;
        RoadGraph graph = new RoadGraph(
                List.of(node(s, 20.0), node(a, 20.5), node(t, 21.0)),
                List.of(motorway(1, s, a, 35, 1.0), motorway(2, a, t, 30, 1.0), motorway(3, s, t, 80, 1.0)));
        double ratio = AStarRouteFinder.maxStraightKmPerCost(graph, TRUCK, RouteOptions.of(RouteMode.SHORTEST));
        DijkstraRouteFinder dijkstra = new DijkstraRouteFinder();

        assertThat(ratio).isGreaterThan(1.0);
        for (GraphNode n : graph.nodes()) {
            double trueKm = dijkstra.findRoute(graph, n.id(), t, TRUCK, RouteMode.SHORTEST).orElseThrow().distanceKm();
            assertThat(AStarRouteFinder.heuristic(n, graph.node(t), ratio)).isLessThanOrEqualTo(trueKm + EPS);
        }
    }

    @Test
    void haversineOfOneDegreeOfLatitudeIsAbout111Km() {
        assertThat(GeoDistance.haversineKm(52.0, 20.0, 53.0, 20.0)).isCloseTo(111.195, within(0.001));
        assertThat(GeoDistance.haversineKm(52.0, 20.0, 52.0, 20.0)).isZero();
    }
}
