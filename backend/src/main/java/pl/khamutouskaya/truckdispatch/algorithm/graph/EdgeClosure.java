package pl.khamutouskaya.truckdispatch.algorithm.graph;

import java.time.LocalDateTime;

public record EdgeClosure(long edgeId, LocalDateTime startAt, LocalDateTime endAt) {

    public EdgeClosure {
        if (!endAt.isAfter(startAt)) {
            throw new IllegalArgumentException("Closure must end after it starts");
        }
    }

    public boolean isActiveAt(LocalDateTime moment) {
        return !moment.isBefore(startAt) && moment.isBefore(endAt);
    }
}
