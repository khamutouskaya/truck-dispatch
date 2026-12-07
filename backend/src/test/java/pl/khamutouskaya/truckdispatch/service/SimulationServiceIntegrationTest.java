package pl.khamutouskaya.truckdispatch.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.transaction.AfterTransaction;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.simulation.GeoPoint;
import pl.khamutouskaya.truckdispatch.algorithm.simulation.Polyline;
import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.DriverLocation;
import pl.khamutouskaya.truckdispatch.domain.DriverStatus;
import pl.khamutouskaya.truckdispatch.domain.LocationSource;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;
import pl.khamutouskaya.truckdispatch.repository.DriverLocationRepository;
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.OrderRouteEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadNodeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

@SpringBootTest
@Transactional
class SimulationServiceIntegrationTest {

    private static final double STEP_MIN = 10;

    @Autowired private SimulationService simulationService;
    @Autowired private AssignmentService assignmentService;
    @Autowired private TransportOrderRepository transportOrderRepository;
    @Autowired private RoadNodeRepository roadNodeRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private DriverLocationRepository driverLocationRepository;
    @Autowired private OrderRouteEdgeRepository orderRouteEdgeRepository;
    @Autowired private RoadGraphService roadGraphService;

    @AfterTransaction
    void reloadGraphFromCleanDatabase() {
        roadGraphService.reload();
    }

    private RoadNode node(String name) {
        return roadNodeRepository.findAll().stream().filter(n -> n.getName().equals(name)).findFirst().orElseThrow();
    }

    private TransportOrder assignedOrder() {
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
        transportOrderRepository.saveAndFlush(order);
        assignmentService.assign(order.getId());
        assertThat(order.getAssignedDriver().getId()).isEqualTo(1L);
        return order;
    }

    private int runUntilDone(TransportOrder order, Integer forgetAtTick) {
        for (int tick = 1; tick <= 500; tick++) {
            simulationService.advance(STEP_MIN);
            if (forgetAtTick != null && tick == forgetAtTick) {
                simulationService.forgetTimelines();
            }
            if (order.getStatus() == OrderStatus.DONE) {
                return tick;
            }
        }
        throw new AssertionError("Order not finished in 500 ticks");
    }

    @Test
    void driverDrivesWholeTripAndBecomesAvailableAtUnloading() {
        TransportOrder order = assignedOrder();
        Driver driver = driverRepository.findById(1L).orElseThrow();
        double plannedDrivingMin = orderRouteEdgeRepository.findByOrderIdOrderBySeq(order.getId()).stream()
                .mapToDouble(OrderRouteEdge::getBaseTimeMin).sum();

        simulationService.advance(STEP_MIN);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.ASSIGNED);
        simulationService.advance(STEP_MIN);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.IN_PROGRESS);

        runUntilDone(order, null);

        RoadNode gdansk = node("Gdańsk");
        assertThat(driver.getStatus()).isEqualTo(DriverStatus.AVAILABLE);
        assertThat(driver.getCurrentLat()).isCloseTo(gdansk.getLat(), within(1e-9));
        assertThat(driver.getCurrentLon()).isCloseTo(gdansk.getLon(), within(1e-9));
        assertThat(driver.getLocationSource()).isEqualTo(LocationSource.SIMULATION);

        boolean needsBreak = plannedDrivingMin > 270;
        assertThat(driver.getDrivingTimeTodayMin()).isEqualTo((int) Math.round(plannedDrivingMin));
        assertThat(driver.getContinuousDrivingMin())
                .isEqualTo((int) Math.round(needsBreak ? plannedDrivingMin - 270 : plannedDrivingMin));

        List<DriverLocation> track = driverLocationRepository.findByOrderIdOrderByRecordedAtAscIdAsc(order.getId());
        assertThat(track).allSatisfy(p -> assertThat(p.getSource()).isEqualTo(LocationSource.SIMULATION));
        for (int i = 1; i < track.size(); i++) {
            assertThat(Duration.between(track.get(i - 1).getRecordedAt(), track.get(i).getRecordedAt()))
                    .isEqualTo(Duration.ofMinutes(10));
        }
        assertThat(track.getFirst().getLat()).isCloseTo(node("Warszawa").getLat(), within(1e-9));
        assertThat(track.getLast().getLat()).isGreaterThan(54.0);

        assertThat(order.getStartedAt()).isEqualTo(track.getFirst().getRecordedAt());
        assertThat(order.getFinishedAt()).isEqualTo(track.getLast().getRecordedAt());
        double trackKm = Polyline.lengthKm(track.stream().map(p -> new GeoPoint(p.getLat(), p.getLon())).toList());
        assertThat(order.getActualDistanceKm()).isCloseTo(trackKm, within(1e-9)).isGreaterThan(250.0);
        assertThat(order.getBreakCount()).isEqualTo(needsBreak ? 1 : 0);
        assertThat(order.getRestCount()).isZero();
    }

    @Test
    void tripContinuesIdenticallyAfterRestart() {
        TransportOrder first = assignedOrder();
        int ticksWithoutRestart = runUntilDone(first, null);
        Driver driver = driverRepository.findById(1L).orElseThrow();
        int drivingWithoutRestart = driver.getDrivingTimeTodayMin();

        driver.setDrivingTimeTodayMin(0);
        driver.setDrivingTimeWeekMin(1200);
        driver.setContinuousDrivingMin(0);
        driver.setCurrentLat(node("Warszawa").getLat());
        driver.setCurrentLon(node("Warszawa").getLon());
        TransportOrder second = assignedOrder();
        int ticksWithRestart = runUntilDone(second, 20);

        assertThat(ticksWithRestart).isEqualTo(ticksWithoutRestart);
        assertThat(driver.getDrivingTimeTodayMin()).isEqualTo(drivingWithoutRestart);
    }

    @Test
    void ordersWithoutDriverOrFinishedAreIgnored() {
        long before = driverLocationRepository.count();

        simulationService.advance(STEP_MIN);

        assertThat(driverLocationRepository.count()).isEqualTo(before);
    }
}
