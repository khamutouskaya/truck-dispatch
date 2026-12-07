package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.repository.RoadEdgeRepository;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class RoadGraphServiceIntegrationTest {

    @Autowired
    private RoadGraphService roadGraphService;

    @Autowired
    private RoadEdgeRepository roadEdgeRepository;

    @Test
    void graphFromMigrationsIsLoadedAndStronglyConnected() {
        RoadGraph graph = roadGraphService.graph();

        assertThat(graph.nodeCount()).isEqualTo(113);
        assertThat(graph.edgeCount()).isEqualTo(440);
        assertThat(graph.isStronglyConnected()).isTrue();
    }

    @Test
    void graphWithoutTollRoadsIsStillStronglyConnected() {
        RoadGraph graph = roadGraphService.graph();
        List<GraphEdge> all = graph.nodes().stream().flatMap(n -> graph.outgoingEdges(n.id()).stream()).toList();
        List<GraphEdge> free = all.stream().filter(e -> !e.toll()).toList();

        assertThat(all).filteredOn(GraphEdge::toll).hasSize(162);
        assertThat(new RoadGraph(graph.nodes(), free).isStronglyConnected()).isTrue();
    }

    @Test
    @Transactional(readOnly = true)
    void edgeGeometryIsReadFromJsonbColumn() {
        RoadEdge edge = roadEdgeRepository.findAll().getFirst();

        assertThat(edge.getGeometry()).startsWith("[[").endsWith("]]");
    }
}
