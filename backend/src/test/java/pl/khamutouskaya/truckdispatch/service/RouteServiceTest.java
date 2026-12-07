package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphNode;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.algorithm.graph.Route;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteOptions;
import pl.khamutouskaya.truckdispatch.algorithm.graph.VehicleProfile;
import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.Terrain;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RouteServiceTest {

    private static final long A = 1, B = 2, T = 3;
    private static final VehicleProfile TRUCK = VehicleProfile.empty(4.0, 14000);

    @Mock
    private RoadGraphService roadGraphService;

    @InjectMocks
    private RouteService routeService;

    @BeforeEach
    void setUp() {
        RoadGraph graph = new RoadGraph(
                List.of(new GraphNode(A, "A", 52.0, 20.0),
                        new GraphNode(B, "B", 52.1, 20.0),
                        new GraphNode(T, "T", 52.5, 20.0)),
                List.of(edge(10, A, T, 70, RoadType.LOCAL),
                        edge(11, B, T, 50, RoadType.MOTORWAY)));
        when(roadGraphService.graph()).thenReturn(graph);
    }

    private static GraphEdge edge(long id, long from, long to, double km, RoadType type) {
        return new GraphEdge(id, from, to, km, type, Terrain.FLAT, null, null, 1.0, false);
    }

    @Test
    void driverStandingInADrivesToBBecauseMotorwayFromBIsFaster() {
        Route route = routeService.routeFromPosition(52.0, 20.0, T, TRUCK, RouteOptions.of(RouteMode.FASTEST)).orElseThrow();

        assertThat(route.startNodeId()).isEqualTo(B);
        assertThat(route.startOffsetMin()).isCloseTo(17.346, within(1e-3));
        assertThat(route.totalTimeMin()).isCloseTo(54.846, within(1e-3));
        assertThat(route.edges()).extracting(GraphEdge::id).containsExactly(11L);
        assertThat(route.distanceKm()).isEqualTo(50.0);
    }

    @Test
    void routeBetweenNodesHasNoFirstMile() {
        Route route = routeService.routeBetweenNodes(A, T, TRUCK, RouteOptions.of(RouteMode.FASTEST)).orElseThrow();

        assertThat(route.startOffsetMin()).isZero();
        assertThat(route.totalTimeMin()).isCloseTo(60.0, within(1e-9));
    }

    @Test
    void returnsEmptyWhenTargetIsUnreachable() {
        assertThat(routeService.routeBetweenNodes(T, A, TRUCK, RouteOptions.of(RouteMode.FASTEST))).isEmpty();
    }
}
