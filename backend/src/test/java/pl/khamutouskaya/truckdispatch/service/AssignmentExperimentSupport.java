package pl.khamutouskaya.truckdispatch.service;

import org.springframework.jdbc.core.JdbcTemplate;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.DefaultCriteria;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.MinMaxNormalizer;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision.RankedCandidate;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Random;

final class AssignmentExperimentSupport {

    static final int ORDER_COUNT = 150;
    static final long SEED = 20261204L;
    static final String[] CRITERIA = {"distanceToLoadingKm", "timeToLoadingH", "remainingDrivingTodayH",
            "stopTimeH", "vehicleUtilization"};
    static final boolean[] HIGHER_IS_BETTER = {false, false, true, false, true};
    static final double[] DEFAULT_WEIGHTS = {DefaultCriteria.K1_WEIGHT, DefaultCriteria.K2_WEIGHT,
            DefaultCriteria.K3_WEIGHT, DefaultCriteria.K4_WEIGHT, DefaultCriteria.K5_WEIGHT};

    private static final VehicleType[] TYPES = {VehicleType.TILT, VehicleType.TILT, VehicleType.TILT,
            VehicleType.REFRIGERATOR, VehicleType.CONTAINER, VehicleType.FLATBED, VehicleType.TANKER};

    static final String REST_HEADER = "sr_odpoczynki_11h,proc_zlecen_z_odpoczynkiem,sr_h_do_konca_zlecenia";

    record ExperimentOrder(int number, TransportOrder order, List<RankedCandidate> candidates,
                           LocalDateTime evaluatedAt) {
    }

    record RestKpi(double rests, double ordersWithRestPercent, double hoursToFinish) {

        String csv() {
            return String.format(java.util.Locale.ROOT, "%.2f,%.1f,%.2f", rests, ordersWithRestPercent, hoursToFinish);
        }
    }

    record Kpi(double km, double hours, double remainingH, double stops, double utilization) {

        double get(int i) {
            return switch (i) {
                case 0 -> km;
                case 1 -> hours;
                case 2 -> remainingH;
                case 3 -> stops;
                default -> utilization;
            };
        }

        boolean dominates(Kpi other) {
            boolean strictlyBetter = false;
            for (int i = 0; i < CRITERIA.length; i++) {
                double diff = HIGHER_IS_BETTER[i] ? get(i) - other.get(i) : other.get(i) - get(i);
                if (diff < -1e-9) {
                    return false;
                }
                if (diff > 1e-9) {
                    strictlyBetter = true;
                }
            }
            return strictlyBetter;
        }
    }

    private AssignmentExperimentSupport() {
    }

    static void loadDemoDrivers(JdbcTemplate jdbcTemplate) throws IOException {
        String script = Files.readString(Path.of("../tools/demo-data/add_demo_drivers.sql"), StandardCharsets.UTF_8);
        for (String statement : script.split(";\\s*\\n")) {
            String trimmed = statement.strip();
            if (!trimmed.isEmpty() && !trimmed.equals("BEGIN") && !trimmed.equals("COMMIT")) {
                jdbcTemplate.execute(trimmed);
            }
        }
    }

    static List<ExperimentOrder> evaluateRandomOrders(AssignmentService assignmentService,
                                                      TransportOrderRepository orderRepository,
                                                      RoadNodeRepository nodeRepository) {
        List<RoadNode> nodes = nodeRepository.findAll().stream().sorted(Comparator.comparing(RoadNode::getId)).toList();
        Random random = new Random(SEED);
        LocalDateTime now = LocalDateTime.now();
        List<ExperimentOrder> orders = new ArrayList<>();
        for (int i = 1; i <= ORDER_COUNT; i++) {
            TransportOrder order = randomOrder(orderRepository, nodes, random, now);
            LocalDateTime evaluatedAt = LocalDateTime.now();
            AssignmentDecision decision = assignmentService.evaluate(order.getId());
            orders.add(new ExperimentOrder(i, order, decision.ranking(), evaluatedAt));
        }
        return orders;
    }

    private static TransportOrder randomOrder(TransportOrderRepository repository, List<RoadNode> nodes, Random random,
                                              LocalDateTime now) {
        RoadNode loading = nodes.get(random.nextInt(nodes.size()));
        RoadNode unloading;
        do {
            unloading = nodes.get(random.nextInt(nodes.size()));
        } while (unloading.getId().equals(loading.getId()));
        TransportOrder order = new TransportOrder();
        order.setLoadingNode(loading);
        order.setUnloadingNode(unloading);
        order.setCargoWeightKg(2_000 + 1_000 * random.nextInt(21));
        order.setCargoVolumeM3(10 + random.nextInt(31));
        order.setRequiredVehicleType(TYPES[random.nextInt(TYPES.length)]);
        LocalDateTime loadingDeadline = now.plusHours(4 + random.nextInt(9));
        order.setLoadingDeadline(loadingDeadline);
        order.setDeliveryDeadline(loadingDeadline.plusHours(30));
        order.setEstimatedLoadingMin(60);
        order.setEstimatedUnloadingMin(60);
        return repository.saveAndFlush(order);
    }

    static double value(RankedCandidate candidate, int criterion) {
        return candidate.values().get(CRITERIA[criterion]).raw();
    }

    static RankedCandidate winner(List<RankedCandidate> candidates, double[] weights) {
        int n = candidates.size();
        double[] scores = new double[n];
        for (int c = 0; c < CRITERIA.length; c++) {
            int criterion = c;
            double[] raw = candidates.stream().mapToDouble(r -> value(r, criterion)).toArray();
            double[] norm = MinMaxNormalizer.normalize(raw, HIGHER_IS_BETTER[c]);
            for (int i = 0; i < n; i++) {
                scores[i] += weights[c] * norm[i];
            }
        }
        int best = 0;
        for (int i = 1; i < n; i++) {
            if (better(candidates.get(i), scores[i], candidates.get(best), scores[best])) {
                best = i;
            }
        }
        return candidates.get(best);
    }

    private static boolean better(RankedCandidate a, double scoreA, RankedCandidate b, double scoreB) {
        if (Math.abs(scoreA - scoreB) > 1e-12) {
            return scoreA > scoreB;
        }
        int byArrival = a.trip().arrivalAtLoading().compareTo(b.trip().arrivalAtLoading());
        if (byArrival != 0) {
            return byArrival < 0;
        }
        int byKm = Double.compare(a.trip().distanceToLoadingKm(), b.trip().distanceToLoadingKm());
        if (byKm != 0) {
            return byKm < 0;
        }
        return a.driverId() < b.driverId();
    }

    static Kpi average(List<RankedCandidate> winners) {
        double[] sum = new double[CRITERIA.length];
        for (RankedCandidate w : winners) {
            for (int i = 0; i < CRITERIA.length; i++) {
                sum[i] += value(w, i);
            }
        }
        int n = winners.size();
        return new Kpi(sum[0] / n, sum[1] / n, sum[2] / n, sum[3] / n, sum[4] / n);
    }

    static RestKpi restKpi(List<ExperimentOrder> orders, List<RankedCandidate> winners) {
        double rests = 0;
        double withRest = 0;
        double toFinish = 0;
        for (int i = 0; i < winners.size(); i++) {
            AssignmentDecision.TripSummary trip = winners.get(i).trip();
            rests += trip.restCount();
            withRest += trip.restCount() > 0 ? 1 : 0;
            toFinish += java.time.Duration.between(orders.get(i).evaluatedAt(), trip.finish()).toMinutes() / 60.0;
        }
        int n = winners.size();
        return new RestKpi(rests / n, 100.0 * withRest / n, toFinish / n);
    }

    static List<RankedCandidate> winners(List<ExperimentOrder> orders, double[] weights) {
        return orders.stream().map(o -> winner(o.candidates(), weights)).toList();
    }

    static List<ExperimentOrder> withCandidates(List<ExperimentOrder> orders) {
        return orders.stream().filter(o -> !o.candidates().isEmpty()).toList();
    }

    static void checkMatchesAlgorithm(List<ExperimentOrder> orders) {
        for (ExperimentOrder o : orders) {
            if (winner(o.candidates(), DEFAULT_WEIGHTS).driverId() != o.candidates().getFirst().driverId()) {
                throw new AssertionError("Rescoring differs from the algorithm for order " + o.number());
            }
        }
    }

    static Path resultsDir() throws IOException {
        Path dir = Path.of(System.getProperty("experiments.results.dir", "../experiments/results"));
        Files.createDirectories(dir);
        return dir;
    }
}
