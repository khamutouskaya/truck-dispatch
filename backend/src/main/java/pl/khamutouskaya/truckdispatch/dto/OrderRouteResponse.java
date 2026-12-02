package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RoadType;
import pl.khamutouskaya.truckdispatch.domain.RouteLeg;

import java.time.LocalDateTime;
import java.util.List;

public record OrderRouteResponse(
        long orderId,
        OrderStatus status,
        List<Edge> edges,
        Execution execution
) {

    public record Edge(
            int seq,
            RouteLeg leg,
            long edgeId,
            String fromNodeName,
            String toNodeName,
            RoadType roadType,
            double distanceKm,
            double plannedTimeMin,
            double baseTimeMin,
            double plannedDelayFactor,
            Double actualTimeMin,
            Double delayFactorBefore,
            Double delayFactorAfter,
            List<double[]> geometryLatLon
    ) {
    }

    public record Execution(
            LocalDateTime startedAt,
            LocalDateTime finishedAt,
            double durationMin,
            double actualDistanceKm,
            int breakCount,
            int restCount
    ) {
    }
}
