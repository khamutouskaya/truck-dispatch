package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.transaction.AfterTransaction;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.learning.DelayFactorLearner;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.RouteMode;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;
import pl.khamutouskaya.truckdispatch.repository.OrderRouteEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

@SpringBootTest
@Transactional
@TestPropertySource(properties = {
        "simulator.congestion[0].from=Warszawa",
        "simulator.congestion[0].to=Ostróda",
        "simulator.congestion[0].factor=1.25"})
class LearningServiceIntegrationTest {

    private static final double STEP_MIN = 1;
    private static final double TOLERANCE = 0.003;

    @Autowired private SimulationService simulationService;
    @Autowired private AssignmentService assignmentService;
    @Autowired private RoadGraphService roadGraphService;
    @Autowired private TransportOrderRepository transportOrderRepository;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private RoadEdgeRepository roadEdgeRepository;
    @Autowired private OrderRouteEdgeRepository orderRouteEdgeRepository;

    @AfterTransaction
    void reloadGraphFromCleanDatabase() {
        roadGraphService.reload();
    }

    private RoadNode node(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name)).findFirst().orElseThrow();
    }

    private TransportOrder assignedWarszawaGdanskOrder() {
        LocalDateTime now = LocalDateTime.now();
        TransportOrder order = new TransportOrder();
        order.setLoadingNode(node("Warszawa"));
        order.setUnloadingNode(node("Gdańsk"));
        order.setCargoWeightKg(7_000);
        order.setCargoVolumeM3(30);
        order.setRequiredVehicleType(VehicleType.TILT);
        order.setLoadingDeadline(now.plusHours(6));
        order.setDeliveryDeadline(now.plusHours(30));
        order.setEstimatedLoadingMin(60);
        order.setEstimatedUnloadingMin(60);
        order.setRouteMode(RouteMode.FASTEST);
        transportOrderRepository.saveAndFlush(order);
        assignmentService.assign(order.getId());
        return order;
    }

    private void driveUntilDone(TransportOrder order) {
        for (int tick = 0; tick < 2000 && order.getStatus() != OrderStatus.DONE; tick++) {
            simulationService.advance(STEP_MIN);
        }
        assertThat(order.getStatus()).isEqualTo(OrderStatus.DONE);
    }

    @Test
    void oneTripTeachesHiddenCongestionOnlyWhereItIs() {
        TransportOrder order = assignedWarszawaGdanskOrder();

        List<OrderRouteEdge> route = orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId());
        RoadEdge congested = route.stream().map(OrderRouteEdge::getEdge)
                .filter(e -> e.getFromNode().getName().equals("Warszawa") && e.getToNode().getName().equals("Ostróda"))
                .findFirst().orElseThrow(() -> new AssertionError("Route Warszawa → Gdańsk should use S7 via Ostróda"));

        driveUntilDone(order);

        assertThat(congested.getDelayFactor()).isCloseTo(1.05, within(TOLERANCE));
        route.stream().map(OrderRouteEdge::getEdge).filter(e -> !e.getId().equals(congested.getId()))
                .forEach(e -> assertThat(e.getDelayFactor()).as(e.getFromNode().getName() + " → " + e.getToNode().getName())
                        .isCloseTo(1.0, within(TOLERANCE)));
        RoadEdge reverse = roadEdgeRepository.findAll().stream()
                .filter(e -> e.getFromNode().getName().equals("Ostróda") && e.getToNode().getName().equals("Warszawa"))
                .findFirst().orElseThrow();
        assertThat(reverse.getDelayFactor()).isEqualTo(1.0);

        GraphEdge inMemory = roadGraphService.graph().outgoingEdges(congested.getFromNode().getId()).stream()
                .filter(e -> e.id() == congested.getId()).findFirst().orElseThrow();
        assertThat(inMemory.delayFactor()).isEqualTo(congested.getDelayFactor());
    }

    @Test
    void learningStoresActualTimeAndDelayFactorBeforeAndAfter() {
        TransportOrder order = assignedWarszawaGdanskOrder();
        List<OrderRouteEdge> route = orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId());
        List<Double> factorsBefore = route.stream().map(r -> r.getEdge().getDelayFactor()).toList();

        driveUntilDone(order);

        List<OrderRouteEdge> measured = route.stream().filter(r -> r.getActualTimeMin() != null).toList();
        assertThat(measured).isNotEmpty();
        for (int i = 0; i < route.size(); i++) {
            OrderRouteEdge r = route.get(i);
            if (r.getActualTimeMin() == null) {
                assertThat(r.getDelayFactorBefore()).isNull();
                assertThat(r.getDelayFactorAfter()).isNull();
                continue;
            }
            assertThat(r.getDelayFactorBefore()).isEqualTo(factorsBefore.get(i));
            assertThat(r.getDelayFactorAfter())
                    .isEqualTo(DelayFactorLearner.update(r.getDelayFactorBefore(), r.getActualTimeMin(), r.getBaseTimeMin()))
                    .isEqualTo(r.getEdge().getDelayFactor());
        }
    }
}
