package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.RoadClosure;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;

import java.time.LocalDateTime;

public record RoadClosureResponse(
        Long id,
        long edgeId,
        long fromNodeId,
        String fromNodeName,
        long toNodeId,
        String toNodeName,
        LocalDateTime startAt,
        LocalDateTime endAt,
        String reason,
        boolean active,
        LocalDateTime createdAt
) {
    public static RoadClosureResponse from(RoadClosure closure, LocalDateTime now) {
        RoadEdge edge = closure.getEdge();
        return new RoadClosureResponse(closure.getId(), edge.getId(),
                edge.getFromNode().getId(), edge.getFromNode().getName(),
                edge.getToNode().getId(), edge.getToNode().getName(),
                closure.getStartAt(), closure.getEndAt(),
                closure.getReason(), closure.isActiveAt(now), closure.getCreatedAt());
    }
}
