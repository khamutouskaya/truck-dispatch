package pl.khamutouskaya.truckdispatch.algorithm.graph;

import org.junit.jupiter.api.Test;
import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

abstract class RouteFinderContractTest {

    private static final double EPS = 1e-9;

    private static final VehicleProfile HIGH_EMPTY = VehicleProfile.empty(4.0, 14000);
    private static final VehicleProfile LOW_EMPTY = VehicleProfile.empty(3.4, 7500);
    private static final VehicleProfile HIGH_LOADED = VehicleProfile.loaded(4.0, 14000, 18000);

    protected abstract RouteFinder finder();

    private static final long WARSZAWA = 1, SKIERNIEWICE = 2, LODZ = 3;

    private static RoadGraph documentationExample() {
        return new RoadGraph(
                List.of(new GraphNode(WARSZAWA, "Warszawa", 52.2297, 21.0122),
                        new GraphNode(SKIERNIEWICE, "Skierniewice", 51.9547, 20.1583),
                        new GraphNode(LODZ, "Łódź", 51.7592, 19.4560)),
                List.of(edge(10, WARSZAWA, LODZ, 135, RoadType.MOTORWAY),
                        edge(11, WARSZAWA, SKIERNIEWICE, 70, RoadType.NATIONAL),
                        edge(12, SKIERNIEWICE, LODZ, 55, RoadType.REGIONAL)));
    }

    @Test
    void choosesFasterMotorwayAlthoughItIsLongerInKm() {
        Route route = finder().findRoute(documentationExample(), WARSZAWA, LODZ, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(10L);
        assertThat(route.distanceKm()).isCloseTo(135.0, within(EPS));
        assertThat(route.totalTimeMin()).isCloseTo(101.25, within(EPS));
        assertThat(route.startNodeId()).isEqualTo(WARSZAWA);
        assertThat(route.targetNodeId()).isEqualTo(LODZ);
    }

    @Test
    void recordsEntryTimeOfEveryEdge() {
        Route route = finder().findRoute(documentationExample(), WARSZAWA, SKIERNIEWICE, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();
        RoadGraph graph = new RoadGraph(documentationExample().nodes(), List.of(
                edge(11, WARSZAWA, SKIERNIEWICE, 70, RoadType.NATIONAL),
                edge(12, SKIERNIEWICE, LODZ, 55, RoadType.REGIONAL)));

        Route twoEdges = finder().findRoute(graph, WARSZAWA, LODZ, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edgeEntryMin()).containsExactly(0.0);
        double firstEdgeMin = 70 / 70.0 * 60;
        assertThat(twoEdges.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(twoEdges.edgeEntryMin().get(0)).isCloseTo(0.0, within(EPS));
        assertThat(twoEdges.edgeEntryMin().get(1)).isCloseTo(firstEdgeMin, within(EPS));
        assertThat(twoEdges.totalTimeMin()).isCloseTo(firstEdgeMin + 55 / 70.0 * 60, within(EPS));
        assertThat(twoEdges.distanceKm()).isCloseTo(125.0, within(EPS));
    }

    private static final long A = 1, B = 2, C = 3;

    private static RoadGraph viaductGraph() {
        GraphEdge direct = new GraphEdge(10, A, B, 50, RoadType.NATIONAL, Terrain.FLAT,
                null, 3.8, 1.0, false);
        return new RoadGraph(nearbyNodes(A, B, C), List.of(direct,
                edge(11, A, C, 80, RoadType.MOTORWAY),
                edge(12, C, B, 80, RoadType.MOTORWAY)));
    }

    @Test
    void lowVehicleGoesUnderViaduct() {
        Route route = finder().findRoute(viaductGraph(), A, B, LOW_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(10L);
        assertThat(route.totalTimeMin()).isCloseTo(50 / 70.0 * 60, within(EPS));
    }

    @Test
    void highVehicleTakesDetourAroundViaduct() {
        Route route = finder().findRoute(viaductGraph(), A, B, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(route.totalTimeMin()).isCloseTo(120.0, within(EPS));
    }

    @Test
    void returnsEmptyWhenOnlyRoadIsClosedForVehicle() {
        GraphEdge onlyRoad = new GraphEdge(10, A, B, 50, RoadType.NATIONAL, Terrain.FLAT,
                null, 3.8, 1.0, false);
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B), List.of(onlyRoad));

        assertThat(finder().findRoute(graph, A, B, HIGH_EMPTY, RouteMode.FASTEST)).isEmpty();
    }

    @Test
    void returnsEmptyWhenTargetIsUnreachable() {
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B),
                List.of(edge(10, B, A, 50, RoadType.NATIONAL)));

        Optional<Route> route = finder().findRoute(graph, A, B, HIGH_EMPTY, RouteMode.FASTEST);

        assertThat(route).isEmpty();
    }

    @Test
    void emptyTruckCrossesMountainsButLoadedTruckGoesAround() {
        GraphEdge mountain = new GraphEdge(10, A, B, 100, RoadType.NATIONAL,
                Terrain.MOUNTAIN, null, null, 1.0, false);
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B, C), List.of(mountain,
                edge(11, A, C, 90, RoadType.MOTORWAY),
                edge(12, C, B, 85, RoadType.MOTORWAY)));

        Route empty = finder().findRoute(graph, A, B, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();
        Route loaded = finder().findRoute(graph, A, B, HIGH_LOADED, RouteMode.FASTEST).orElseThrow();

        assertThat(empty.edges()).extracting(GraphEdge::id).containsExactly(10L);
        assertThat(empty.totalTimeMin()).isCloseTo(100 / 52.5 * 60, within(EPS));
        assertThat(loaded.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(loaded.totalTimeMin()).isCloseTo(131.25, within(EPS));
    }

    private static final long S1 = 1, S2 = 2, S3 = 3, T = 4;

    private static RoadGraph threeStartsGraph() {
        return new RoadGraph(nearbyNodes(S1, S2, S3, T), List.of(
                edge(10, S1, T, 120, RoadType.MOTORWAY),
                edge(11, S2, T, 60, RoadType.MOTORWAY),
                edge(12, S3, T, 100, RoadType.MOTORWAY)));
    }

    @Test
    void picksBestStartIncludingFirstMile() {
        Map<Long, RouteStart> starts = Map.of(S1, minutes(5.0), S2, minutes(40.0), S3, minutes(12.0));

        Route route = finder().findRoute(threeStartsGraph(), starts, T, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.startNodeId()).isEqualTo(S2);
        assertThat(route.startOffsetMin()).isEqualTo(40.0);
        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(11L);
        assertThat(route.edgeEntryMin()).containsExactly(40.0);
        assertThat(route.totalTimeMin()).isCloseTo(85.0, within(EPS));
        assertThat(route.graphTimeMin()).isCloseTo(45.0, within(EPS));
    }

    @Test
    void startNodeCanBeReachedFasterThroughAnotherStart() {
        long y = 1, x = 2, t = 3;
        RoadGraph graph = new RoadGraph(nearbyNodes(y, x, t), List.of(
                edge(10, y, x, 20, RoadType.MOTORWAY),
                edge(11, x, t, 40, RoadType.MOTORWAY)));

        Route route = finder().findRoute(graph, Map.of(x, minutes(30.0), y, RouteStart.ZERO), t, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.startNodeId()).isEqualTo(y);
        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(10L, 11L);
        assertThat(route.totalTimeMin()).isCloseTo(45.0, within(EPS));
    }

    @Test
    void startEqualToTargetGivesEmptyRoute() {
        Route route = finder().findRoute(threeStartsGraph(), Map.of(T, minutes(12.0)), T, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();

        assertThat(route.edges()).isEmpty();
        assertThat(route.distanceKm()).isZero();
        assertThat(route.totalTimeMin()).isEqualTo(12.0);
    }

    @Test
    void rejectsInvalidArguments() {
        RoadGraph graph = threeStartsGraph();

        assertThatThrownBy(() -> finder().findRoute(graph, Map.of(), T, HIGH_EMPTY, RouteMode.FASTEST))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> finder().findRoute(graph, Map.of(S1, minutes(-1.0)), T, HIGH_EMPTY, RouteMode.FASTEST))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> finder().findRoute(graph, S1, 99, HIGH_EMPTY, RouteMode.FASTEST))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void shortestModeChoosesFewerKilometresAndStillReportsTimeFromFormula() {
        Route fastest = finder().findRoute(documentationExample(), WARSZAWA, LODZ, HIGH_EMPTY, RouteMode.FASTEST)
                .orElseThrow();
        Route shortest = finder().findRoute(documentationExample(), WARSZAWA, LODZ, HIGH_EMPTY, RouteMode.SHORTEST)
                .orElseThrow();

        assertThat(fastest.edges()).extracting(GraphEdge::id).containsExactly(10L);
        assertThat(shortest.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(shortest.distanceKm()).isCloseTo(125.0, within(EPS));
        assertThat(shortest.totalTimeMin()).isCloseTo(70 / 70.0 * 60 + 55 / 70.0 * 60, within(EPS));
        assertThat(shortest.edgeEntryMin()).containsExactly(0.0, 60.0);
        assertThat(shortest.totalTimeMin()).isGreaterThan(fastest.totalTimeMin());
        assertThat(shortest.distanceKm()).isLessThan(fastest.distanceKm());
    }

    @Test
    void shortestModeComparesFirstMileInKilometres() {
        Map<Long, RouteStart> starts = Map.of(
                S1, new RouteStart(2.0, 3.0),
                S2, new RouteStart(70.0, 50.0),
                S3, new RouteStart(10.0, 30.0));

        Route fastest = finder().findRoute(threeStartsGraph(), starts, T, HIGH_EMPTY, RouteMode.FASTEST).orElseThrow();
        Route shortest = finder().findRoute(threeStartsGraph(), starts, T, HIGH_EMPTY, RouteMode.SHORTEST).orElseThrow();

        assertThat(fastest.startNodeId()).isEqualTo(S1);
        assertThat(fastest.totalTimeMin()).isCloseTo(93.0, within(EPS));
        assertThat(shortest.startNodeId()).isEqualTo(S3);
        assertThat(shortest.distanceKm()).isCloseTo(100.0, within(EPS));
        assertThat(shortest.startOffsetMin()).isEqualTo(30.0);
        assertThat(shortest.totalTimeMin()).isCloseTo(105.0, within(EPS));
    }

    @Test
    void shortestModeRespectsViaductLimit() {
        Route low = finder().findRoute(viaductGraph(), A, B, LOW_EMPTY, RouteMode.SHORTEST).orElseThrow();
        Route high = finder().findRoute(viaductGraph(), A, B, HIGH_EMPTY, RouteMode.SHORTEST).orElseThrow();

        assertThat(low.edges()).extracting(GraphEdge::id).containsExactly(10L);
        assertThat(high.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(high.distanceKm()).isCloseTo(160.0, within(EPS));
    }

    private static RoadGraph tollMotorwayGraph() {
        return new RoadGraph(nearbyNodes(A, B, C), List.of(
                tollEdge(10, A, B, 100, RoadType.MOTORWAY),
                edge(11, A, C, 60, RoadType.NATIONAL),
                edge(12, C, B, 60, RoadType.NATIONAL)));
    }

    @Test
    void avoidTollsClosesTollRoadsInBothModes() {
        for (RouteMode mode : RouteMode.values()) {
            Route withTolls = finder().findRoute(tollMotorwayGraph(), A, B, HIGH_EMPTY,
                    new RouteOptions(mode, false)).orElseThrow();
            Route withoutTolls = finder().findRoute(tollMotorwayGraph(), A, B, HIGH_EMPTY,
                    new RouteOptions(mode, true)).orElseThrow();

            assertThat(withTolls.edges()).extracting(GraphEdge::id).containsExactly(10L);
            assertThat(withoutTolls.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
            assertThat(withoutTolls.edges()).noneMatch(GraphEdge::toll);
            assertThat(withoutTolls.totalTimeMin()).isCloseTo(120 / 70.0 * 60, within(EPS));
        }
    }

    @Test
    void avoidTollsTakesFreeDetourEvenWhenItIsMuchLonger() {
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B, C), List.of(
                tollEdge(10, A, B, 100, RoadType.NATIONAL),
                edge(11, A, C, 200, RoadType.NATIONAL),
                edge(12, C, B, 200, RoadType.NATIONAL)));

        Route route = finder().findRoute(graph, A, B, HIGH_EMPTY, new RouteOptions(RouteMode.SHORTEST, true))
                .orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
        assertThat(route.distanceKm()).isCloseTo(400.0, within(EPS));
    }

    @Test
    void returnsEmptyWhenOnlyTollRoadLeadsToTarget() {
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B), List.of(tollEdge(10, A, B, 100, RoadType.MOTORWAY)));

        assertThat(finder().findRoute(graph, A, B, HIGH_EMPTY, new RouteOptions(RouteMode.FASTEST, true))).isEmpty();
        assertThat(finder().findRoute(graph, A, B, HIGH_EMPTY, new RouteOptions(RouteMode.FASTEST, false))).isPresent();
    }

    private static final LocalDateTime DEPARTURE = LocalDateTime.of(2026, 12, 1, 8, 0);

    private static RouteOptions withClosures(RouteMode mode, EdgeClosure... closures) {
        return new RouteOptions(mode, false, new ClosureSchedule(DEPARTURE, List.of(closures)));
    }

    @Test
    void closedEdgeIsSkippedOnlyWhileTheClosureLasts() {
        EdgeClosure motorwayClosed = new EdgeClosure(10, DEPARTURE.minusHours(1), DEPARTURE.plusHours(1));
        EdgeClosure motorwayClosedLater = new EdgeClosure(10, DEPARTURE.plusHours(3), DEPARTURE.plusHours(5));

        for (RouteMode mode : RouteMode.values()) {
            Route closed = finder().findRoute(tollMotorwayGraph(), A, B, HIGH_EMPTY, withClosures(mode,
                    motorwayClosed)).orElseThrow();
            Route openAgain = finder().findRoute(tollMotorwayGraph(), A, B, HIGH_EMPTY, withClosures(mode,
                    motorwayClosedLater)).orElseThrow();

            assertThat(closed.edges()).extracting(GraphEdge::id).containsExactly(11L, 12L);
            assertThat(openAgain.edges()).extracting(GraphEdge::id).containsExactly(10L);
        }
    }

    @Test
    void closureIsCheckedAtTheMomentOfEnteringTheEdge() {
        EdgeClosure secondEdgeClosedAfter30Min = new EdgeClosure(12, DEPARTURE.plusMinutes(30),
                DEPARTURE.plusHours(10));
        RoadGraph graph = new RoadGraph(nearbyNodes(A, B, C), List.of(
                edge(11, A, C, 70, RoadType.NATIONAL),
                edge(12, C, B, 70, RoadType.NATIONAL),
                edge(13, A, B, 200, RoadType.NATIONAL)));

        Route route = finder().findRoute(graph, A, B, HIGH_EMPTY, withClosures(RouteMode.SHORTEST,
                secondEdgeClosedAfter30Min)).orElseThrow();

        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(13L);
    }

    private static GraphEdge tollEdge(long id, long from, long to, double km, RoadType type) {
        return new GraphEdge(id, from, to, km, type, Terrain.FLAT, null, null, 1.0, true);
    }

    private static RouteStart minutes(double offsetMin) {
        return new RouteStart(0, offsetMin);
    }

    protected static GraphEdge edge(long id, long from, long to, double km, RoadType type) {
        return new GraphEdge(id, from, to, km, type, Terrain.FLAT, null, null, 1.0, false);
    }

    protected static List<GraphNode> nearbyNodes(long... ids) {
        return java.util.Arrays.stream(ids)
                .mapToObj(id -> new GraphNode(id, "N" + id, 52.0 + id * 0.01, 21.0))
                .toList();
    }
}
