package pl.khamutouskaya.truckdispatch.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record RoadClosureRequest(
        @NotNull(message = "Edge is required")
        Long edgeId,

        @NotNull(message = "Start is required")
        LocalDateTime startAt,

        @NotNull(message = "End is required")
        LocalDateTime endAt,

        @Size(max = 200, message = "Reason must have at most 200 characters")
        String reason
) {
}
