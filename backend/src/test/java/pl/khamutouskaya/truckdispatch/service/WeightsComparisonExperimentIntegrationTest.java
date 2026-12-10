package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.AhpWeights;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision.RankedCandidate;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.ExperimentOrder;
import pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.Kpi;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.List;
import java.util.Locale;

import static pl.khamutouskaya.truckdispatch.service.AssignmentExperimentSupport.DEFAULT_WEIGHTS;

@Tag("experiment")
@SpringBootTest
@Transactional
class WeightsComparisonExperimentIntegrationTest {

    private static final double[][] AHP_MATRIX = {
            {1, 1, 2, 2, 2},
            {1, 1, 3, 2, 2},
            {1.0 / 2, 1.0 / 3, 1, 1, 1},
            {1.0 / 2, 1.0 / 2, 1, 1, 1},
            {1.0 / 2, 1.0 / 2, 1, 1, 1}};

    @Autowired private AssignmentService assignmentService;
    @Autowired private TransportOrderRepository transportOrderRepository;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private JdbcTemplate jdbcTemplate;

    @Test
    void defaultWeightsVersusAhpWeights() throws IOException {
        AssignmentExperimentSupport.loadDemoDrivers(jdbcTemplate);
        List<ExperimentOrder> all = AssignmentExperimentSupport.evaluateRandomOrders(assignmentService,
                transportOrderRepository, roadNodeRepository);
        List<ExperimentOrder> orders = AssignmentExperimentSupport.withCandidates(all);
        AssignmentExperimentSupport.checkMatchesAlgorithm(orders);
        double[] ahp = AhpWeights.compute(AHP_MATRIX).weights();

        List<RankedCandidate> byDefault = AssignmentExperimentSupport.winners(orders, DEFAULT_WEIGHTS);
        List<RankedCandidate> byAhp = AssignmentExperimentSupport.winners(orders, ahp);
        int different = 0;
        StringBuilder csv = new StringBuilder("order,loading,unloading,cargo_kg,type,candidates,"
                + "winner_default,km_default,h_default,winner_ahp,km_ahp,h_ahp,same\n");
        for (int i = 0; i < orders.size(); i++) {
            ExperimentOrder o = orders.get(i);
            RankedCandidate d = byDefault.get(i);
            RankedCandidate a = byAhp.get(i);
            boolean same = d.driverId() == a.driverId();
            different += same ? 0 : 1;
            csv.append(String.format(Locale.ROOT, "%d,%s,%s,%d,%s,%d,%s,%.1f,%.2f,%s,%.1f,%.2f,%s%n", o.number(),
                    o.order().getLoadingNode().getName(), o.order().getUnloadingNode().getName(),
                    o.order().getCargoWeightKg(), o.order().getRequiredVehicleType(), o.candidates().size(),
                    d.driverName(), AssignmentExperimentSupport.value(d, 0), AssignmentExperimentSupport.value(d, 1),
                    a.driverName(), AssignmentExperimentSupport.value(a, 0), AssignmentExperimentSupport.value(a, 1),
                    same ? "tak" : "nie"));
        }

        String summary = "wagi,K1,K2,K3,K4,K5,zlecenia_z_kandydatami,inny_zwyciezca,sr_km_do_zaladunku,"
                + "sr_h_do_zaladunku,sr_zapas_bez_noclegu_h,sr_h_postoju,sr_wykorzystanie,"
                + AssignmentExperimentSupport.REST_HEADER + "\n"
                + row("domyślne", DEFAULT_WEIGHTS, orders.size(), 0, AssignmentExperimentSupport.average(byDefault),
                AssignmentExperimentSupport.restKpi(orders, byDefault))
                + row("AHP", ahp, orders.size(), different, AssignmentExperimentSupport.average(byAhp),
                AssignmentExperimentSupport.restKpi(orders, byAhp));
        System.out.printf(Locale.ROOT, "%n=== Wagi domyślne vs AHP (%d zleceń, %d z kandydatami) ===%n%s"
                        + "Inny zwycięzca: %d z %d (%.1f%%)%n", all.size(), orders.size(), summary, different,
                orders.size(), 100.0 * different / orders.size());

        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-default-vs-ahp.csv"), summary,
                StandardCharsets.UTF_8);
        Files.writeString(AssignmentExperimentSupport.resultsDir().resolve("weights-default-vs-ahp-orders.csv"),
                csv.toString(), StandardCharsets.UTF_8);
    }

    private static String row(String name, double[] w, int feasible, int different, Kpi k,
                              AssignmentExperimentSupport.RestKpi rest) {
        return String.format(Locale.ROOT, "%s,%.3f,%.3f,%.3f,%.3f,%.3f,%d,%d,%.1f,%.2f,%.2f,%.2f,%.3f,%s%n", name,
                w[0], w[1], w[2], w[3], w[4], feasible, different, k.km(), k.hours(), k.remainingH(), k.stops(),
                k.utilization(), rest.csv());
    }
}
