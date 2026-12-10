package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision.RankedCandidate;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.ExperimentOrder;
import pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.Kpi;
import pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.RestKpi;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.function.Function;

import static org.assertj.core.api.Assertions.assertThat;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.CRITERIA;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.DEFAULT_WEIGHTS;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.HIGHER_IS_BETTER;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.REST_HEADER;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.average;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.restKpi;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.value;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.winner;
import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.winners;

@Tag("experiment")
@SpringBootTest
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class AssignmentQualityExperimentIntegrationTest {

    private static final String KPI_HEADER = "sr_km_do_zaladunku,sr_h_do_zaladunku,sr_zapas_bez_noclegu_h,sr_h_postoju,"
            + "sr_wykorzystanie";
    private static final String[] KPI_NAMES = {"km do załadunku", "h do załadunku", "zapas jazdy h",
            "h postoju", "wykorzystanie"};
    private static final double STEP = 0.05;
    private static final double SHIFT = 0.05;

    @Autowired private AssignmentService assignmentService;
    @Autowired private TransportOrderRepository transportOrderRepository;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private PlatformTransactionManager transactionManager;

    private List<ExperimentOrder> orders;

    @BeforeAll
    void evaluateOrdersOnce() {
        TransactionTemplate transaction = new TransactionTemplate(transactionManager);
        orders = transaction.execute(status -> {
            try {
                AssignmentExperimentSupport.loadDemoDrivers(jdbcTemplate);
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
            List<ExperimentOrder> all = AssignmentExperimentSupport.evaluateRandomOrders(assignmentService,
                    transportOrderRepository, roadNodeRepository);
            status.setRollbackOnly();
            return AssignmentExperimentSupport.withCandidates(all);
        });
        AssignmentExperimentSupport.checkMatchesAlgorithm(orders);
    }

    @Test
    void authorAlgorithmVersusSimpleRules() throws IOException {
        Random random = new Random(AssignmentExperimentSupport.SEED);
        Map<String, Function<List<RankedCandidate>, RankedCandidate>> rules = new LinkedHashMap<>();
        rules.put("algorytm autorski (K1–K5)", c -> winner(c, DEFAULT_WEIGHTS));
        rules.put("najbliższy kierowca (K1)", c -> c.stream().min(Comparator.comparingDouble(r -> value(r, 0))).orElseThrow());
        rules.put("najwcześniejszy przyjazd (K2)", c -> c.stream().min(Comparator.comparingDouble(r -> value(r, 1))).orElseThrow());
        rules.put("losowy kierowca", c -> c.get(random.nextInt(c.size())));

        Map<String, Kpi> results = new LinkedHashMap<>();
        Map<String, RestKpi> rest = new LinkedHashMap<>();
        for (Map.Entry<String, Function<List<RankedCandidate>, RankedCandidate>> rule : rules.entrySet()) {
            List<RankedCandidate> chosen = orders.stream().map(o -> rule.getValue().apply(o.candidates())).toList();
            results.put(rule.getKey(), average(chosen));
            rest.put(rule.getKey(), restKpi(orders, chosen));
        }

        StringBuilder csv = new StringBuilder("regula," + KPI_HEADER + ",najgorszy_w,najlepszy_w," + REST_HEADER
                + "\n");
        StringBuilder table = new StringBuilder(String.format(Locale.ROOT,
                "%n=== Algorytm autorski vs proste reguły (%d zleceń) ===%n%-32s %9s %8s %8s %8s %8s  %s%n",
                orders.size(), "reguła", "km", "h", "zapas h", "postój h", "wykorz.", "najgorszy w / najlepszy w"));
        for (Map.Entry<String, Kpi> entry : results.entrySet()) {
            Kpi k = entry.getValue();
            String worst = extremes(results, entry.getKey(), true);
            String best = extremes(results, entry.getKey(), false);
            csv.append(String.format(Locale.ROOT, "%s,%.1f,%.2f,%.2f,%.2f,%.3f,%s,%s,%s%n", entry.getKey(), k.km(),
                    k.hours(), k.remainingH(), k.stops(), k.utilization(), worst, best, rest.get(entry.getKey()).csv()));
            table.append(String.format(Locale.ROOT, "%-32s %9.1f %8.2f %8.2f %8.2f %8.3f  %s / %s%n", entry.getKey(),
                    k.km(), k.hours(), k.remainingH(), k.stops(), k.utilization(), worst.isEmpty() ? "—" : worst,
                    best.isEmpty() ? "—" : best));
        }
        table.append(String.format(Locale.ROOT, "%n%-32s %10s %12s %12s%n", "reguła", "odp. 11 h",
                "% z odp.", "h do końca"));
        for (Map.Entry<String, RestKpi> entry : rest.entrySet()) {
            RestKpi r = entry.getValue();
            table.append(String.format(Locale.ROOT, "%-32s %10.2f %12.1f %12.2f%n", entry.getKey(), r.rests(),
                    r.ordersWithRestPercent(), r.hoursToFinish()));
        }
        System.out.println(table);
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("rules-comparison.csv"), csv.toString(),
                StandardCharsets.UTF_8);
    }

    private static String extremes(Map<String, Kpi> results, String rule, boolean worst) {
        List<String> names = new ArrayList<>();
        for (int i = 0; i < CRITERIA.length; i++) {
            int criterion = i;
            boolean higherBetter = HIGHER_IS_BETTER[i];
            Comparator<Kpi> byQuality = Comparator.comparingDouble(k -> higherBetter ? k.get(criterion) : -k.get(criterion));
            Kpi target = worst
                    ? results.values().stream().min(byQuality).orElseThrow()
                    : results.values().stream().max(byQuality).orElseThrow();
            if (Math.abs(results.get(rule).get(i) - target.get(i)) < 1e-9) {
                names.add(KPI_NAMES[i]);
            }
        }
        return String.join("; ", names);
    }

    @Test
    void noOtherWeightsAreBetterInEveryIndicator() throws IOException {
        List<double[]> grid = weightGrid();
        List<List<RankedCandidate>> chosenByGrid = grid.stream().map(w -> winners(orders, w)).toList();
        List<Kpi> kpis = chosenByGrid.stream().map(AssignmentExperimentSupport::average).toList();
        Kpi defaults = average(winners(orders, DEFAULT_WEIGHTS));

        boolean[] onFront = new boolean[grid.size()];
        int frontSize = 0;
        for (int i = 0; i < grid.size(); i++) {
            boolean dominated = false;
            for (int j = 0; j < grid.size() && !dominated; j++) {
                dominated = j != i && kpis.get(j).dominates(kpis.get(i));
            }
            onFront[i] = !dominated;
            frontSize += dominated ? 0 : 1;
        }
        List<Integer> dominatingDefaults = new ArrayList<>();
        for (int i = 0; i < grid.size(); i++) {
            if (kpis.get(i).dominates(defaults)) {
                dominatingDefaults.add(i);
            }
        }

        StringBuilder csv = new StringBuilder("K1,K2,K3,K4,K5," + KPI_HEADER + ",front_pareto,wagi_domyslne,"
                + REST_HEADER + "\n");
        for (int i = 0; i < grid.size(); i++) {
            double[] w = grid.get(i);
            Kpi k = kpis.get(i);
            csv.append(String.format(Locale.ROOT, "%.2f,%.2f,%.2f,%.2f,%.2f,%.1f,%.2f,%.2f,%.2f,%.3f,%s,%s,%s%n",
                    w[0], w[1], w[2], w[3], w[4], k.km(), k.hours(), k.remainingH(), k.stops(), k.utilization(),
                    onFront[i] ? "tak" : "nie", sameWeights(w, DEFAULT_WEIGHTS) ? "tak" : "nie",
                    restKpi(orders, chosenByGrid.get(i)).csv()));
        }
        StringBuilder dominating = new StringBuilder("K1,K2,K3,K4,K5," + KPI_HEADER + "\n");
        for (int i : dominatingDefaults) {
            double[] w = grid.get(i);
            Kpi k = kpis.get(i);
            dominating.append(String.format(Locale.ROOT, "%.2f,%.2f,%.2f,%.2f,%.2f,%.1f,%.2f,%.2f,%.2f,%.3f%n",
                    w[0], w[1], w[2], w[3], w[4], k.km(), k.hours(), k.remainingH(), k.stops(), k.utilization()));
        }
        System.out.printf(Locale.ROOT, "%n=== Przegląd wag (krok %.2f): %d zestawów, front Pareto: %d ===%n"
                        + "wagi domyślne: km %.1f, h %.2f, zapas %.2f, postój h %.2f, wykorzystanie %.3f%n"
                        + "zestawów lepszych od domyślnych we wszystkich wskaźnikach: %d%n",
                STEP, grid.size(), frontSize, defaults.km(), defaults.hours(), defaults.remainingH(), defaults.stops(),
                defaults.utilization(), dominatingDefaults.size());
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-grid.csv"), csv.toString(),
                StandardCharsets.UTF_8);
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-dominating-defaults.csv"),
                dominating.toString(), StandardCharsets.UTF_8);
        assertThat(grid).anyMatch(w -> sameWeights(w, DEFAULT_WEIGHTS));
    }

    @Test
    void smallWeightChangesBarelyChangeDecisions() throws IOException {
        List<RankedCandidate> base = winners(orders, DEFAULT_WEIGHTS);
        Kpi baseKpi = average(base);

        StringBuilder csv = new StringBuilder("kryterium,zmiana_wagi,K1,K2,K3,K4,K5,inny_zwyciezca_proc,"
                + KPI_HEADER + "\n");
        StringBuilder table = new StringBuilder(String.format(Locale.ROOT,
                "%n=== Stabilność: zmiana jednej wagi o ±%.2f (pozostałe proporcjonalnie) ===%n", SHIFT));
        for (int c = 0; c < CRITERIA.length; c++) {
            for (double delta : new double[]{-SHIFT, SHIFT}) {
                double[] w = shifted(DEFAULT_WEIGHTS, c, DEFAULT_WEIGHTS[c] + delta);
                List<RankedCandidate> chosen = winners(orders, w);
                double changed = 100.0 * changedCount(base, chosen) / base.size();
                Kpi k = average(chosen);
                csv.append(String.format(Locale.ROOT, "%s,%+.2f,%.3f,%.3f,%.3f,%.3f,%.3f,%.1f,%.1f,%.2f,%.2f,%.2f,%.3f%n",
                        CRITERIA[c], delta, w[0], w[1], w[2], w[3], w[4], changed, k.km(), k.hours(), k.remainingH(),
                        k.stops(), k.utilization()));
                table.append(String.format(Locale.ROOT, "K%d %+.2f: inny zwycięzca w %.1f%% zleceń, km %+.1f, h %+.2f%n",
                        c + 1, delta, changed, k.km() - baseKpi.km(), k.hours() - baseKpi.hours()));
            }
        }

        Random random = new Random(AssignmentExperimentSupport.SEED);
        double[] changes = new double[1000];
        for (int t = 0; t < changes.length; t++) {
            double[] w = new double[CRITERIA.length];
            double sum = 0;
            for (int c = 0; c < w.length; c++) {
                w[c] = Math.max(0.0, DEFAULT_WEIGHTS[c] + (random.nextDouble() * 2 - 1) * SHIFT);
                sum += w[c];
            }
            for (int c = 0; c < w.length; c++) {
                w[c] /= sum;
            }
            changes[t] = 100.0 * changedCount(base, winners(orders, w)) / base.size();
        }
        java.util.Arrays.sort(changes);
        String random1000 = String.format(Locale.ROOT, "losowe zaburzenia wszystkich wag o ±%.2f (1000 prób): "
                        + "mediana %.1f%%, 90%% prób ≤ %.1f%%, maksimum %.1f%% zleceń z innym zwycięzcą%n",
                SHIFT, changes[500], changes[899], changes[999]);
        table.append(random1000);
        csv.append(String.format(Locale.ROOT, "wszystkie_losowo,±%.2f,,,,,,%.1f/%.1f/%.1f (mediana/p90/max),,,,,%n",
                SHIFT, changes[500], changes[899], changes[999]));

        StringBuilder sweep = new StringBuilder("kryterium,waga," + KPI_HEADER + ",inny_zwyciezca_proc,"
                + REST_HEADER + "\n");
        for (int c = 0; c < CRITERIA.length; c++) {
            for (int step = 0; step <= 10; step++) {
                double weight = step / 10.0;
                double[] w = shifted(DEFAULT_WEIGHTS, c, weight);
                List<RankedCandidate> chosen = winners(orders, w);
                Kpi k = average(chosen);
                sweep.append(String.format(Locale.ROOT, "%s,%.1f,%.1f,%.2f,%.2f,%.2f,%.3f,%.1f,%s%n", CRITERIA[c], weight,
                        k.km(), k.hours(), k.remainingH(), k.stops(), k.utilization(),
                        100.0 * changedCount(base, chosen) / base.size(), restKpi(orders, chosen).csv()));
            }
        }
        System.out.println(table);
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-stability.csv"), csv.toString(),
                StandardCharsets.UTF_8);
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-sweep.csv"), sweep.toString(),
                StandardCharsets.UTF_8);
    }

    private static int changedCount(List<RankedCandidate> a, List<RankedCandidate> b) {
        int count = 0;
        for (int i = 0; i < a.size(); i++) {
            count += a.get(i).driverId() == b.get(i).driverId() ? 0 : 1;
        }
        return count;
    }

    private static double[] shifted(double[] weights, int criterion, double newWeight) {
        double clamped = Math.min(1.0, Math.max(0.0, newWeight));
        double rest = 1.0 - weights[criterion];
        double[] result = new double[weights.length];
        for (int i = 0; i < weights.length; i++) {
            result[i] = i == criterion ? clamped : weights[i] / rest * (1.0 - clamped);
        }
        return result;
    }

    private static List<double[]> weightGrid() {
        int units = (int) Math.round(1 / STEP);
        List<double[]> grid = new ArrayList<>();
        for (int a = 0; a <= units; a++) {
            for (int b = 0; a + b <= units; b++) {
                for (int c = 0; a + b + c <= units; c++) {
                    for (int d = 0; a + b + c + d <= units; d++) {
                        int e = units - a - b - c - d;
                        grid.add(new double[]{a * STEP, b * STEP, c * STEP, d * STEP, e * STEP});
                    }
                }
            }
        }
        return grid;
    }

    private static boolean sameWeights(double[] a, double[] b) {
        for (int i = 0; i < a.length; i++) {
            if (Math.abs(a[i] - b[i]) > 1e-9) {
                return false;
            }
        }
        return true;
    }
}
