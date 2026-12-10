package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.RejectionReason;
import pl.khamutouskaya.truckdispatch.domain.AssignmentResult;
import pl.khamutouskaya.truckdispatch.domain.DriverStatus;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RouteLeg;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision.RankedCandidate;
import pl.khamutouskaya.truckdispatch.dto.AssignmentDecision.RejectedDriver;
import pl.khamutouskaya.truckdispatch.exception.ConflictException;
import pl.khamutouskaya.truckdispatch.exception.ErrorCode;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;
import pl.khamutouskaya.truckdispatch.repository.AssignmentResultRepository;
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.OrderRouteEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

@SpringBootTest
@Transactional
class AssignmentServiceIntegrationTest {

    @Autowired private AssignmentService assignmentService;
    @Autowired private TransportOrderRepository transportOrderRepository;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private AssignmentResultRepository assignmentResultRepository;
    @Autowired private JsonMapper jsonMapper;
    @Autowired private OrderRouteEdgeRepository orderRouteEdgeRepository;

    private RoadNode node(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name)).findFirst().orElseThrow();
    }

    private TransportOrder newOrder(int loadingInHours) {
        LocalDateTime now = LocalDateTime.now();
        TransportOrder order = new TransportOrder();
        order.setLoadingNode(node("Warszawa"));
        order.setUnloadingNode(node("Gdańsk"));
        order.setCargoWeightKg(7_000);
        order.setCargoVolumeM3(30);
        order.setRequiredVehicleType(VehicleType.TILT);
        order.setLoadingDeadline(now.plusHours(loadingInHours));
        order.setDeliveryDeadline(now.plusHours(30));
        order.setEstimatedLoadingMin(60);
        order.setEstimatedUnloadingMin(60);
        return transportOrderRepository.saveAndFlush(order);
    }

    private static Map<Long, RejectionReason> reasons(AssignmentDecision decision) {
        return decision.rejected().stream().collect(Collectors.toMap(RejectedDriver::driverId, RejectedDriver::reason));
    }

    @Test
    void assignsDriverFromWarsawAndExplainsEveryRejection() {
        TransportOrder order = newOrder(6);

        AssignmentDecision decision = assignmentService.assign(order.getId());

        assertThat(decision.assignedDriverId()).isEqualTo(1L);
        RankedCandidate winner = decision.ranking().getFirst();
        assertThat(winner.rank()).isEqualTo(1);
        assertThat(winner.assigned()).isTrue();
        assertThat(winner.trip().arrivalAtLoading()).isBefore(order.getLoadingDeadline());
        assertThat(winner.values().get("vehicleUtilization").raw()).isCloseTo(7_000 / 24_000.0, within(1e-9));
        double sumOfWeighted = winner.values().values().stream().mapToDouble(v -> v.weighted()).sum();
        assertThat(sumOfWeighted).isCloseTo(winner.score(), within(1e-9));

        long available = driverRepository.findByStatus(DriverStatus.AVAILABLE).size()
                + 1;
        assertThat(decision.ranking().size() + decision.rejected().size()).isEqualTo((int) available);

        Map<Long, RejectionReason> reasons = reasons(decision);
        assertThat(reasons.get(6L)).isEqualTo(RejectionReason.WEEKLY_LIMIT);
        assertThat(decision.rejected().stream().filter(r -> r.driverId() == 6L).findFirst().orElseThrow().reasons())
                .doesNotContain(RejectionReason.LATE_LOADING);
        assertThat(reasons.get(8L)).isEqualTo(RejectionReason.WEEKLY_LIMIT);
        assertThat(reasons.get(2L)).isEqualTo(RejectionReason.TYPE);
        assertThat(reasons).doesNotContainKeys(9L, 10L, 11L, 12L);

        assertThat(order.getStatus()).isEqualTo(OrderStatus.ASSIGNED);
        assertThat(order.getAssignedDriver().getId()).isEqualTo(1L);
        assertThat(driverRepository.findById(1L).orElseThrow().getStatus()).isEqualTo(DriverStatus.ON_ROUTE);

        List<AssignmentResult> history = assignmentResultRepository.findByOrderIdOrderByCreatedAtDescIdDesc(order.getId());
        assertThat(history).hasSize(1);
        assertThat(history.getFirst().getScore()).isEqualTo(winner.score());
        AssignmentDecision fromDb = jsonMapper.readValue(history.getFirst().getDetails(), AssignmentDecision.class);
        assertThat(fromDb.assignedDriverId()).isEqualTo(1L);
        assertThat(fromDb.criteria()).extracting(AssignmentDecision.CriterionInfo::name).containsExactly(
                "distanceToLoadingKm", "timeToLoadingH", "remainingDrivingTodayH", "stopTimeH", "vehicleUtilization");
    }

    @Test
    void shortestModeDrivesFewerKilometresThanFastestButNotFaster() {
        TransportOrder order = newOrder(6);
        order.setRouteMode(RouteMode.FASTEST);
        AssignmentDecision fastest = assignmentService.evaluate(order.getId());
        order.setRouteMode(RouteMode.SHORTEST);
        AssignmentDecision shortest = assignmentService.evaluate(order.getId());

        assertThat(fastest.routeMode()).isEqualTo(RouteMode.FASTEST);
        assertThat(shortest.routeMode()).isEqualTo(RouteMode.SHORTEST);
        RankedCandidate fast = fastest.ranking().getFirst();
        RankedCandidate shortestWinner = shortest.ranking().stream()
                .filter(c -> c.driverId() == fast.driverId()).findFirst().orElseThrow();
        assertThat(shortestWinner.trip().loadedDistanceKm()).isLessThanOrEqualTo(fast.trip().loadedDistanceKm());
        assertThat(shortestWinner.trip().loadedDrivingMin()).isGreaterThanOrEqualTo(fast.trip().loadedDrivingMin());
    }

    @Test
    void orderWithoutTollRoadsGetsPlannedRouteWithoutTollEdges() {
        TransportOrder order = newOrder(6);
        order.setAvoidTolls(true);

        AssignmentDecision decision = assignmentService.assign(order.getId());
        List<OrderRouteEdge> route = orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId());

        assertThat(decision.avoidTolls()).isTrue();
        assertThat(decision.assignedDriverId()).isNotNull();
        assertThat(route).isNotEmpty().noneMatch(e -> e.getEdge().isToll());
    }

    @Test
    void decisionSavedBeforeNewFieldsIsStillReadable() {
        String legacy = """
                {"orderId": 1, "evaluatedAt": "2026-12-01T10:00:00", "assignedDriverId": 1, "criteria": [],
                 "ranking": [{"rank": 1, "driverId": 1, "driverName": "Jan Kowalski", "vehicleRegistration": "WX 12345",
                   "score": 1.0, "assigned": true, "values": {},
                   "trip": {"distanceToLoadingKm": 10, "firstMileKm": 2, "loadedDistanceKm": 300,
                     "emptyDrivingMin": 12, "loadedDrivingMin": 240, "arrivalAtLoading": "2026-12-01T10:12:00",
                     "finish": "2026-12-01T16:00:00", "breakCount": 0, "restCount": 0,
                     "remainingDrivingTodayMin": 288}}],
                 "rejected": []}
                """;

        AssignmentDecision decision = jsonMapper.readValue(legacy, AssignmentDecision.class);

        assertThat(decision.routeMode()).isNull();
        assertThat(decision.avoidTolls()).isNull();
        assertThat(decision.ranking().getFirst().trip().extensionCount()).isNull();
        assertThat(decision.ranking().getFirst().trip().restCount()).isZero();
    }

    @Test
    void savesPlannedRouteOfWinner() {
        TransportOrder order = newOrder(6);

        AssignmentDecision decision = assignmentService.assign(order.getId());
        List<OrderRouteEdge> route = orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId());

        assertThat(route).isNotEmpty();
        assertThat(route).extracting(OrderRouteEdge::getLeg).containsOnly(RouteLeg.LOADED);
        assertThat(route).extracting(OrderRouteEdge::getSeq)
                .containsExactlyElementsOf(java.util.stream.IntStream.range(0, route.size()).boxed().toList());
        assertThat(route.getFirst().getEdge().getFromNode().getName()).isEqualTo("Warszawa");
        assertThat(route.getLast().getEdge().getToNode().getName()).isEqualTo("Gdańsk");
        for (int i = 1; i < route.size(); i++) {
            assertThat(route.get(i).getEdge().getFromNode().getId())
                    .isEqualTo(route.get(i - 1).getEdge().getToNode().getId());
        }
        double plannedSum = route.stream().mapToDouble(OrderRouteEdge::getPlannedTimeMin).sum();
        assertThat(plannedSum).isCloseTo(decision.ranking().getFirst().trip().loadedDrivingMin(), within(1e-6));
        assertThat(route).allSatisfy(e -> assertThat(e.getBaseTimeMin()).isCloseTo(e.getPlannedTimeMin(), within(1e-9)));
    }

    @Test
    void orderStaysNewWhenNobodyCanMakeIt() {
        TransportOrder order = newOrder(6);
        order.setLoadingNode(node("Kraków"));
        order.setLoadingDeadline(LocalDateTime.now().plusMinutes(30));
        transportOrderRepository.saveAndFlush(order);

        AssignmentDecision decision = assignmentService.assign(order.getId());

        assertThat(decision.assignedDriverId()).isNull();
        assertThat(decision.ranking()).isEmpty();
        assertThat(order.getStatus()).isEqualTo(OrderStatus.NEW);
        assertThat(reasons(decision).get(1L)).isEqualTo(RejectionReason.LATE_LOADING);
        RejectedDriver lodzTanker = decision.rejected().stream().filter(r -> r.driverId() == 3L).findFirst().orElseThrow();
        assertThat(lodzTanker.reasons()).containsExactly(RejectionReason.TYPE, RejectionReason.LATE_LOADING);

        AssignmentResult saved = assignmentResultRepository.findByOrderIdOrderByCreatedAtDescIdDesc(order.getId()).getFirst();
        assertThat(saved.getDriver()).isNull();
        assertThat(saved.getScore()).isNull();
        assertThat(orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId())).isEmpty();
    }

    @Test
    void evaluateDoesNotChangeAnything() {
        TransportOrder order = newOrder(6);

        AssignmentDecision preview = assignmentService.evaluate(order.getId());

        assertThat(preview.assignedDriverId()).isEqualTo(1L);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.NEW);
        assertThat(driverRepository.findById(1L).orElseThrow().getStatus()).isEqualTo(DriverStatus.AVAILABLE);
        assertThat(assignmentResultRepository.findByOrderIdOrderByCreatedAtDescIdDesc(order.getId())).isEmpty();
    }

    @Test
    void assignedOrderCannotBeAssignedAgain() {
        TransportOrder order = newOrder(6);
        assignmentService.assign(order.getId());

        assertThatThrownBy(() -> assignmentService.assign(order.getId()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("ASSIGNED");
    }

    @Test
    void orderWithPassedLoadingDeadlineIsNotAssigned() {
        TransportOrder order = newOrder(-2);

        assertThatThrownBy(() -> assignmentService.assign(order.getId()))
                .isInstanceOf(ConflictException.class)
                .extracting(e -> ((ConflictException) e).getCode())
                .isEqualTo(ErrorCode.LOADING_DEADLINE_PASSED);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.NEW);
        assertThat(assignmentResultRepository.findByOrderIdOrderByCreatedAtDescIdDesc(order.getId())).isEmpty();
    }

    @Test
    void unknownOrderGives404() {
        assertThatThrownBy(() -> assignmentService.assign(999_999L)).isInstanceOf(NotFoundException.class);
    }
}
