package pl.khamutouskaya.truckdispatch.algorithm.graph;

import pl.khamutouskaya.truckdispatch.domain.RouteMode;

import java.util.Objects;
import java.util.OptionalDouble;

public record RouteOptions(RouteMode mode, boolean avoidTolls, ClosureSchedule closures) {

    public RouteOptions {
        Objects.requireNonNull(mode, "mode");
        Objects.requireNonNull(closures, "closures");
    }

    public RouteOptions(RouteMode mode, boolean avoidTolls) {
        this(mode, avoidTolls, ClosureSchedule.NONE);
    }

    public static RouteOptions of(RouteMode mode) {
        return new RouteOptions(mode, false);
    }

    public RouteOptions withClosures(ClosureSchedule schedule) {
        return new RouteOptions(mode, avoidTolls, schedule);
    }

    public double edgeCost(GraphEdge edge, VehicleProfile vehicle) {
        return cost(edge, EdgeTimeCalculator.travelTimeMin(edge, vehicle));
    }

    public double cost(GraphEdge edge, double travelTimeMin) {
        return switch (mode) {
            case FASTEST -> travelTimeMin;
            case SHORTEST -> edge.distanceKm();
        };
    }

    public double startCost(RouteStart start) {
        return switch (mode) {
            case FASTEST -> start.offsetMin();
            case SHORTEST -> start.offsetKm();
        };
    }

    public boolean isUsable(GraphEdge edge, VehicleProfile vehicle) {
        return !EdgeTimeCalculator.isClosedFor(edge, vehicle) && !(avoidTolls && edge.toll());
    }

    public OptionalDouble travelTimeAt(GraphEdge edge, VehicleProfile vehicle, double entryMin) {
        if (closures.isClosedAt(edge.id(), entryMin)) {
            return OptionalDouble.empty();
        }
        return OptionalDouble.of(EdgeTimeCalculator.travelTimeMin(edge, vehicle));
    }
}
