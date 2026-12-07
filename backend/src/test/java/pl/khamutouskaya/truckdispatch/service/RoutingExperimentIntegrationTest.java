package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import pl.khamutouskaya.truckdispatch.algorithm.graph.ClosureSchedule;
import pl.khamutouskaya.truckdispatch.algorithm.graph.DijkstraRouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.EdgeClosure;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphNode;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.algorithm.graph.Route;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteFinder;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RouteOptions;
import pl.khamutouskaya.truckdispatch.algorithm.graph.VehicleProfile;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

@Tag("experiment")
@SpringBootTest
class RoutingExperimentIntegrationTest {

    private static final VehicleProfile TRUCK = VehicleProfile.loaded(4.0, 14_000, 18_000);
    private static final RouteFinder DIJKSTRA = new DijkstraRouteFinder();
    private static final LocalDateTime DEPARTURE = LocalDateTime.of(2026, 12, 7, 8, 0);

    private static final List<String[]> PAIRS = List.of(
            new String[]{"Szczecin", "Rzeszów"},
            new String[]{"Gdańsk", "Kraków"},
            new String[]{"Warszawa", "Gdańsk"},
            new String[]{"Poznań", "Lublin"},
            new String[]{"Wrocław", "Białystok"},
            new String[]{"Katowice", "Olsztyn"},
            new String[]{"Łódź", "Szczecin"},
            new String[]{"Kraków", "Zakopane"},
            new String[]{"Bydgoszcz", "Kielce"},
            new String[]{"Zielona Góra", "Warszawa"},
            new String[]{"Opole", "Gdynia"},
            new String[]{"Rzeszów", "Suwałki"},
            new String[]{"Koszalin", "Łódź"},
            new String[]{"Wrocław", "Kraków"},
            new String[]{"Lublin", "Gdańsk"});

    private static final List<String[]> A1_PAIRS = List.of(
            new String[]{"Gdańsk", "Toruń"},
            new String[]{"Gdańsk", "Łódź"},
            new String[]{"Grudziądz", "Włocławek"},
            new String[]{"Elbląg", "Bydgoszcz"});

    @Autowired
    private RoadGraphService roadGraphService;

    private record Variant(RouteMode mode, boolean avoidTolls) {
    }

    @Test
    void fastestVersusShortestWithAndWithoutTolls() throws IOException {
        RoadGraph graph = roadGraphService.graph();
        List<Variant> variants = List.of(new Variant(RouteMode.FASTEST, false), new Variant(RouteMode.SHORTEST, false),
                new Variant(RouteMode.FASTEST, true), new Variant(RouteMode.SHORTEST, true));

        StringBuilder csv = new StringBuilder("from,to,mode,avoid_tolls,distance_km,time_min,toll_km,route\n");
        StringBuilder table = new StringBuilder(String.format(Locale.ROOT,
                "%n=== FASTEST vs SHORTEST, z opłatami i bez (ciężarówka 4,0 m, 32 t) ===%n%-26s %13s %13s %13s %13s%n",
                "para", "F+płatne", "S+płatne", "F bez opłat", "S bez opłat"));

        for (String[] pair : PAIRS) {
            long from = nodeId(graph, pair[0]);
            long to = nodeId(graph, pair[1]);
            List<Route> routes = new ArrayList<>();
            for (Variant variant : variants) {
                Route route = DIJKSTRA.findRoute(graph, from, to, TRUCK,
                        new RouteOptions(variant.mode(), variant.avoidTolls())).orElseThrow();
                routes.add(route);
                csv.append(String.format(Locale.ROOT, "%s,%s,%s,%s,%.1f,%.1f,%.1f,%s%n", pair[0], pair[1],
                        variant.mode(), variant.avoidTolls(), route.distanceKm(), route.totalTimeMin(),
                        tollKm(route), describe(graph, route)));
            }
            Route fastest = routes.get(0);
            Route shortest = routes.get(1);
            assertThat(shortest.distanceKm()).isLessThanOrEqualTo(fastest.distanceKm() + 1e-9);
            assertThat(fastest.totalTimeMin()).isLessThanOrEqualTo(shortest.totalTimeMin() + 1e-9);
            assertThat(tollKm(routes.get(2))).isZero();
            assertThat(tollKm(routes.get(3))).isZero();

            table.append(String.format(Locale.ROOT, "%-26s", pair[0] + " → " + pair[1]));
            routes.forEach(r -> table.append(String.format(Locale.ROOT, " %5.0f km %4.0fm", r.distanceKm(),
                    r.totalTimeMin())));
            table.append('\n');
        }
        System.out.println(table);
        write("routing-modes-tolls.csv", csv.toString());
    }

    @Test
    void closingA1BetweenGrudziadzAndTorunSendsTrucksToNationalRoads() throws IOException {
        RoadGraph graph = roadGraphService.graph();
        Set<Long> a1 = edgesBetween(graph, "Grudziądz", "Toruń");
        assertThat(a1).hasSize(2);
        ClosureSchedule closed = new ClosureSchedule(DEPARTURE, a1.stream()
                .map(id -> new EdgeClosure(id, DEPARTURE.minusHours(1), DEPARTURE.plusDays(2)))
                .toList());

        StringBuilder csv = new StringBuilder("from,to,scenario,distance_km,time_min,toll_km,route\n");
        StringBuilder table = new StringBuilder(String.format(Locale.ROOT,
                "%n=== Zamknięcie A1 Grudziądz – Toruń (FASTEST) ===%n"));
        for (String[] pair : A1_PAIRS) {
            long from = nodeId(graph, pair[0]);
            long to = nodeId(graph, pair[1]);
            RouteOptions open = new RouteOptions(RouteMode.FASTEST, false).withClosures(
                    new ClosureSchedule(DEPARTURE, List.of()));
            Route before = DIJKSTRA.findRoute(graph, from, to, TRUCK, open).orElseThrow();
            Route after = DIJKSTRA.findRoute(graph, from, to, TRUCK, open.withClosures(closed)).orElseThrow();

            assertThat(after.edges()).noneMatch(e -> a1.contains(e.id()));
            assertThat(after.totalTimeMin()).isGreaterThanOrEqualTo(before.totalTimeMin() - 1e-9);
            for (Route route : List.of(before, after)) {
                csv.append(String.format(Locale.ROOT, "%s,%s,%s,%.1f,%.1f,%.1f,%s%n", pair[0], pair[1],
                        route == before ? "A1 otwarta" : "A1 zamknięta", route.distanceKm(), route.totalTimeMin(),
                        tollKm(route), describe(graph, route)));
            }
            table.append(String.format(Locale.ROOT, "%s → %s: %.0f km / %.0f min → %.0f km / %.0f min (+%.0f min)%n"
                            + "   przed: %s%n   po:    %s%n", pair[0], pair[1], before.distanceKm(),
                    before.totalTimeMin(), after.distanceKm(), after.totalTimeMin(),
                    after.totalTimeMin() - before.totalTimeMin(), describe(graph, before), describe(graph, after)));
        }
        System.out.println(table);
        write("a1-closure.csv", csv.toString());
    }

    private static long nodeId(RoadGraph graph, String name) {
        return graph.nodes().stream().filter(n -> n.name().equals(name)).map(GraphNode::id).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown node " + name));
    }

    private static Set<Long> edgesBetween(RoadGraph graph, String a, String b) {
        long idA = nodeId(graph, a);
        long idB = nodeId(graph, b);
        return graph.nodes().stream()
                .flatMap(n -> graph.outgoingEdges(n.id()).stream())
                .filter(e -> (e.fromId() == idA && e.toId() == idB) || (e.fromId() == idB && e.toId() == idA))
                .map(GraphEdge::id)
                .collect(Collectors.toSet());
    }

    private static double tollKm(Route route) {
        return route.edges().stream().filter(GraphEdge::toll).mapToDouble(GraphEdge::distanceKm).sum();
    }

    private static String describe(RoadGraph graph, Route route) {
        List<String> names = new ArrayList<>();
        names.add(graph.node(route.startNodeId()).name());
        route.edges().forEach(e -> names.add(graph.node(e.toId()).name()));
        return String.join(" → ", names);
    }

    private static void write(String fileName, String csv) throws IOException {
        Path dir = Path.of(System.getProperty("experiments.results.dir", "../experiments/results"));
        Files.createDirectories(dir);
        Files.writeString(dir.resolve(fileName), csv, StandardCharsets.UTF_8);
    }
}
