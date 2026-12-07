package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class ClosureSchedule {

    public static final ClosureSchedule NONE = new ClosureSchedule(LocalDateTime.MIN, List.of());

    private final LocalDateTime departure;
    private final Map<Long, List<EdgeClosure>> byEdgeId;

    public ClosureSchedule(LocalDateTime departure, Collection<EdgeClosure> closures) {
        this.departure = departure;
        this.byEdgeId = closures.stream().collect(Collectors.groupingBy(EdgeClosure::edgeId));
    }

    private ClosureSchedule(LocalDateTime departure, Map<Long, List<EdgeClosure>> byEdgeId) {
        this.departure = departure;
        this.byEdgeId = byEdgeId;
    }

    public LocalDateTime departure() {
        return departure;
    }

    public ClosureSchedule departingAt(LocalDateTime newDeparture) {
        return new ClosureSchedule(newDeparture, byEdgeId);
    }

    public boolean isClosedAt(long edgeId, double minutesFromDeparture) {
        List<EdgeClosure> closures = byEdgeId.get(edgeId);
        if (closures == null) {
            return false;
        }
        LocalDateTime moment = departure.plusSeconds(Math.round(minutesFromDeparture * 60));
        return closures.stream().anyMatch(c -> c.isActiveAt(moment));
    }
}
