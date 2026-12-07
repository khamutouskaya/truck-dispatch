package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import pl.khamutouskaya.truckdispatch.algorithm.graph.GeoDistance;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeSimulation;
import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.RoadNode;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;

import java.util.ArrayList;
import java.util.List;

public final class CandidateFilter {

    public static final double MAX_STRAIGHT_DISTANCE_KM = 800;

    private CandidateFilter() {
    }

    public static List<RejectionReason> dataCheck(Driver driver, Vehicle vehicle) {
        List<RejectionReason> reasons = new ArrayList<>();
        if (vehicle == null) {
            reasons.add(RejectionReason.NO_VEHICLE);
        }
        if (driver.getCurrentLat() == null || driver.getCurrentLon() == null) {
            reasons.add(RejectionReason.NO_LOCATION);
        }
        return reasons;
    }

    public static List<RejectionReason> quickCheck(Driver driver, Vehicle vehicle, TransportOrder order) {
        List<RejectionReason> reasons = new ArrayList<>();
        if (vehicle.getType() != order.getRequiredVehicleType()) {
            reasons.add(RejectionReason.TYPE);
        }
        if (vehicle.getCapacityKg() < order.getCargoWeightKg() || vehicle.getVolumeM3() < order.getCargoVolumeM3()) {
            reasons.add(RejectionReason.CAPACITY);
        }
        if (straightDistanceToLoadingKm(driver, order) > MAX_STRAIGHT_DISTANCE_KM) {
            reasons.add(RejectionReason.TOO_FAR);
        }
        return reasons;
    }

    public static List<RejectionReason> deadlineCheck(WorkTimeSimulation simulation, TransportOrder order) {
        List<RejectionReason> reasons = new ArrayList<>();
        if (simulation.arrivalAtLoading().isAfter(order.getLoadingDeadline())) {
            reasons.add(RejectionReason.LATE_LOADING);
        }
        if (simulation.finish().isAfter(order.getDeliveryDeadline())) {
            reasons.add(RejectionReason.LATE_DELIVERY);
        }
        if (simulation.weeklyLimitExceeded()) {
            reasons.add(RejectionReason.WEEKLY_LIMIT);
        }
        if (simulation.fortnightLimitExceeded()) {
            reasons.add(RejectionReason.FORTNIGHT_LIMIT);
        }
        return reasons;
    }

    public static double straightDistanceToLoadingKm(Driver driver, TransportOrder order) {
        RoadNode loading = order.getLoadingNode();
        return GeoDistance.haversineKm(driver.getCurrentLat(), driver.getCurrentLon(), loading.getLat(), loading.getLon());
    }
}
