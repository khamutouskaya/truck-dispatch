package pl.khamutouskaya.truckdispatch.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TollComparisonApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;
    @Autowired private RoadNodeRepository roadNodeRepository;

    private String nodeId(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name))
                .map(RoadNode::getId).findFirst().map(String::valueOf).orElseThrow();
    }

    private JsonNode compare(String from, String to) throws Exception {
        String json = mockMvc.perform(get("/api/orders/toll-comparison").with(TestAuth.dispatcher())
                        .param("loadingNodeId", nodeId(from))
                        .param("unloadingNodeId", nodeId(to))
                        .param("cargoWeightKg", "7000"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return jsonMapper.readTree(json);
    }

    private static List<String> names(JsonNode variant) {
        List<String> names = new ArrayList<>();
        variant.get("nodeNames").forEach(n -> names.add(n.asString()));
        return names;
    }

    @Test
    void comparesRouteWithAndWithoutTollRoads() throws Exception {
        JsonNode result = compare("Warszawa", "Gdańsk");
        JsonNode withTolls = result.get("withTolls");
        JsonNode withoutTolls = result.get("withoutTolls");

        assertThat(result.get("routeMode").asString()).isEqualTo("SHORTEST");
        assertThat(withTolls.get("tollDistanceKm").asDouble()).isPositive();
        assertThat(withoutTolls.get("tollDistanceKm").asDouble()).isZero();
        assertThat(names(withTolls)).startsWith("Warszawa").endsWith("Gdańsk");
        assertThat(names(withoutTolls)).startsWith("Warszawa").endsWith("Gdańsk");
        double extraKm = withoutTolls.get("distanceKm").asDouble() - withTolls.get("distanceKm").asDouble();
        assertThat(extraKm).isPositive();
        assertThat(result.get("extraDistanceKm").asDouble()).isCloseTo(extraKm, within(1e-9));
        assertThat(result.get("extraDistancePct").asDouble())
                .isCloseTo(100 * extraKm / withTolls.get("distanceKm").asDouble(), within(1e-9));
        assertThat(result.get("extraTimeMin").asDouble()).isPositive();
    }

    @Test
    void routeWithoutTollRoadsGivesZeroDifference() throws Exception {
        JsonNode result = compare("Lublin", "Chełm");

        assertThat(result.get("withTolls").get("tollDistanceKm").asDouble()).isZero();
        assertThat(result.get("extraDistanceKm").asDouble()).isZero();
    }

    @Test
    void validatesNodesAndRole() throws Exception {
        mockMvc.perform(get("/api/orders/toll-comparison").with(TestAuth.dispatcher())
                        .param("loadingNodeId", "999999").param("unloadingNodeId", nodeId("Gdańsk"))
                        .param("cargoWeightKg", "7000"))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/orders/toll-comparison").with(TestAuth.dispatcher())
                        .param("loadingNodeId", nodeId("Gdańsk")).param("unloadingNodeId", nodeId("Gdańsk"))
                        .param("cargoWeightKg", "7000"))
                .andExpect(status().isConflict());
        mockMvc.perform(get("/api/orders/toll-comparison").with(TestAuth.driver(1L, "jan.kowalski"))
                        .param("loadingNodeId", nodeId("Warszawa")).param("unloadingNodeId", nodeId("Gdańsk"))
                        .param("cargoWeightKg", "7000"))
                .andExpect(status().isForbidden());
    }
}
