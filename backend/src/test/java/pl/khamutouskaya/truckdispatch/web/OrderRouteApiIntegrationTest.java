package pl.khamutouskaya.truckdispatch.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.transaction.AfterTransaction;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.service.RoadGraphService;
import pl.khamutouskaya.truckdispatch.service.SimulationService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OrderRouteApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private SimulationService simulationService;
    @Autowired private RoadGraphService roadGraphService;

    @AfterTransaction
    void reloadGraphFromCleanDatabase() {
        roadGraphService.reload();
    }

    private long nodeId(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name))
                .map(RoadNode::getId).findFirst().orElseThrow();
    }

    private long createOrder() throws Exception {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        String body = """
                {"loadingNodeId": %d, "unloadingNodeId": %d, "cargoWeightKg": 7000, "cargoVolumeM3": 30,
                 "requiredVehicleType": "TILT", "loadingDeadline": "%s", "deliveryDeadline": "%s",
                 "estimatedLoadingMin": 60, "estimatedUnloadingMin": 60}
                """.formatted(nodeId("Warszawa"), nodeId("Gdańsk"), now.plusHours(6), now.plusHours(30));
        String json = mockMvc.perform(post("/api/orders").with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return jsonMapper.readTree(json).get("id").asLong();
    }

    private JsonNode route(long orderId) throws Exception {
        String json = mockMvc.perform(get("/api/orders/{id}/route", orderId).with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return jsonMapper.readTree(json);
    }

    @Test
    void assignedOrderHasPlannedRouteEdgeByEdgeAndNoExecutionYet() throws Exception {
        long orderId = createOrder();

        JsonNode route = route(orderId);

        assertThat(route.get("orderId").asLong()).isEqualTo(orderId);
        assertThat(route.get("status").asString()).isEqualTo("ASSIGNED");
        assertThat(route.get("execution").isNull()).isTrue();
        JsonNode edges = route.get("edges");
        assertThat(edges.size()).isPositive();
        boolean loadedSeen = false;
        for (int i = 0; i < edges.size(); i++) {
            JsonNode edge = edges.get(i);
            assertThat(edge.get("seq").asInt()).isEqualTo(i);
            if (edge.get("leg").asString().equals("LOADED")) {
                loadedSeen = true;
            } else {
                assertThat(loadedSeen).as("EMPTY edges come before LOADED").isFalse();
            }
            assertThat(edge.get("plannedDelayFactor").asDouble())
                    .isCloseTo(edge.get("plannedTimeMin").asDouble() / edge.get("baseTimeMin").asDouble(), within(1e-9));
            assertThat(edge.get("actualTimeMin").isNull()).isTrue();
            assertThat(edge.get("delayFactorBefore").isNull()).isTrue();
            assertThat(edge.get("delayFactorAfter").isNull()).isTrue();
            assertThat(edge.get("geometryLatLon").size()).isGreaterThanOrEqualTo(2);
        }
        assertThat(loadedSeen).isTrue();
        assertThat(edges.get(edges.size() - 1).get("toNodeName").asString()).isEqualTo("Gdańsk");
    }

    @Test
    void finishedOrderHasExecutionAndLearnedEdges() throws Exception {
        long orderId = createOrder();
        for (int tick = 0; tick < 300 && !route(orderId).get("status").asString().equals("DONE"); tick++) {
            simulationService.advance(10);
        }

        JsonNode route = route(orderId);

        assertThat(route.get("status").asString()).isEqualTo("DONE");
        JsonNode execution = route.get("execution");
        assertThat(execution.isNull()).isFalse();
        LocalDateTime startedAt = LocalDateTime.parse(execution.get("startedAt").asString());
        LocalDateTime finishedAt = LocalDateTime.parse(execution.get("finishedAt").asString());
        assertThat(execution.get("durationMin").asDouble())
                .isCloseTo(Duration.between(startedAt, finishedAt).toSeconds() / 60.0, within(1e-9));
        assertThat(execution.get("actualDistanceKm").asDouble()).isGreaterThan(250.0);
        assertThat(execution.get("breakCount").asInt()).isGreaterThanOrEqualTo(0);
        assertThat(execution.get("restCount").asInt()).isGreaterThanOrEqualTo(0);
        boolean anyMeasured = false;
        for (JsonNode edge : route.get("edges")) {
            if (!edge.get("actualTimeMin").isNull()) {
                anyMeasured = true;
                assertThat(edge.get("delayFactorBefore").isNull()).isFalse();
                assertThat(edge.get("delayFactorAfter").isNull()).isFalse();
            }
        }
        assertThat(anyMeasured).isTrue();
    }

    @Test
    void orderWithoutRouteHasEmptyEdges() throws Exception {
        mockMvc.perform(get("/api/orders/{id}/route", 1).with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.edges").isEmpty())
                .andExpect(jsonPath("$.execution").isEmpty());
    }

    @Test
    void unknownOrderIs404AndDriverHasNoAccess() throws Exception {
        mockMvc.perform(get("/api/orders/{id}/route", 999_999).with(TestAuth.dispatcher()))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/orders/{id}/route", 1).with(TestAuth.driver(1, "jan.kowalski")))
                .andExpect(status().isForbidden());
    }
}
