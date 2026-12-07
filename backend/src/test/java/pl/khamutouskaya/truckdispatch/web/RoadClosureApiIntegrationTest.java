package pl.khamutouskaya.truckdispatch.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.transaction.AfterTransaction;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;
import pl.khamutouskaya.truckdispatch.repository.RoadEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.VehicleRepository;
import pl.khamutouskaya.truckdispatch.service.RoadGraphService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class RoadClosureApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private RoadEdgeRepository roadEdgeRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private RoadGraphService roadGraphService;

    @AfterTransaction
    void reloadGraphFromCleanDatabase() {
        roadGraphService.reload();
    }

    private long nodeId(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name))
                .map(RoadNode::getId).findFirst().orElseThrow();
    }

    private long edgeId(String from, String to) {
        return roadEdgeRepository.findAll().stream()
                .filter(e -> e.getFromNode().getName().equals(from) && e.getToNode().getName().equals(to))
                .map(RoadEdge::getId).findFirst().orElseThrow();
    }

    private String closureBody(long edgeId, LocalDateTime start, LocalDateTime end) {
        return """
                {"edgeId": %d, "startAt": "%s", "endAt": "%s", "reason": "Remont"}
                """.formatted(edgeId, start, end);
    }

    private JsonNode postClosure(String body) throws Exception {
        String json = mockMvc.perform(post("/api/closures").with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return jsonMapper.readTree(json);
    }

    private List<String> fastestRoute(String from, String to) throws Exception {
        long vehicleId = vehicleRepository.findAll().stream().map(Vehicle::getId).findFirst().orElseThrow();
        String json = mockMvc.perform(get("/api/routes").with(TestAuth.dispatcher())
                        .param("fromNodeId", String.valueOf(nodeId(from)))
                        .param("toNodeId", String.valueOf(nodeId(to)))
                        .param("vehicleId", String.valueOf(vehicleId))
                        .param("mode", "FASTEST"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        List<String> names = new ArrayList<>();
        jsonMapper.readTree(json).get("nodes").forEach(n -> names.add(n.get("name").asString()));
        return names;
    }

    @Test
    void closureAppliesToBothDirectionsAndListsAffectedAssignedOrders() throws Exception {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        String order = """
                {"loadingNodeId": %d, "unloadingNodeId": %d, "cargoWeightKg": 7000, "cargoVolumeM3": 30,
                 "requiredVehicleType": "TILT", "loadingDeadline": "%s", "deliveryDeadline": "%s",
                 "estimatedLoadingMin": 60, "estimatedUnloadingMin": 60, "routeMode": "FASTEST"}
                """.formatted(nodeId("Warszawa"), nodeId("Gdańsk"), now.plusHours(6), now.plusHours(30));
        String orderJson = mockMvc.perform(post("/api/orders").with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ASSIGNED"))
                .andReturn().getResponse().getContentAsString();
        long orderId = jsonMapper.readTree(orderJson).get("id").asLong();
        assertThat(fastestRoute("Warszawa", "Ostróda")).containsExactly("Warszawa", "Ostróda");

        JsonNode created = postClosure(closureBody(edgeId("Ostróda", "Warszawa"), now.minusHours(1),
                now.plusDays(1)));

        assertThat(created.get("closure").get("active").asBoolean()).isTrue();
        assertThat(created.get("affectedOrders")).extracting(o -> o.get("id").asLong()).contains(orderId);
        assertThat(fastestRoute("Warszawa", "Ostróda")).hasSizeGreaterThan(2);
        assertThat(fastestRoute("Ostróda", "Warszawa")).hasSizeGreaterThan(2);

        mockMvc.perform(get("/api/closures").param("active", "true").with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fromNodeName").value("Ostróda"))
                .andExpect(jsonPath("$[0].reason").value("Remont"));

        long closureId = created.get("closure").get("id").asLong();
        mockMvc.perform(delete("/api/closures/" + closureId).with(TestAuth.dispatcher()))
                .andExpect(status().isNoContent());
        assertThat(fastestRoute("Warszawa", "Ostróda")).containsExactly("Warszawa", "Ostróda");
    }

    @Test
    void futureClosureIsListedButNotActive() throws Exception {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        JsonNode created = postClosure(closureBody(edgeId("Kraków", "Katowice"), now.plusDays(2), now.plusDays(3)));

        assertThat(created.get("closure").get("active").asBoolean()).isFalse();
        mockMvc.perform(get("/api/closures").param("active", "true").with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(get("/api/closures").with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void validatesClosure() throws Exception {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        long edge = edgeId("Kraków", "Katowice");

        mockMvc.perform(post("/api/closures").with(TestAuth.dispatcher()).contentType(MediaType.APPLICATION_JSON)
                        .content(closureBody(edge, now.plusHours(2), now.plusHours(1))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CLOSURE_END_NOT_AFTER_START"));
        mockMvc.perform(post("/api/closures").with(TestAuth.dispatcher()).contentType(MediaType.APPLICATION_JSON)
                        .content(closureBody(999_999, now, now.plusHours(1))))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/closures/999999").with(TestAuth.dispatcher()))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/closures").with(TestAuth.driver(1L, "jan.kowalski")))
                .andExpect(status().isForbidden());
    }
}
