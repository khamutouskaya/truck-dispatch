package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.LocationSource;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;

import java.time.LocalDateTime;
import java.util.List;

public record OrderTrackResponse(
        long orderId,
        OrderStatus status,
        Long driverId,
        List<TrackPoint> points
) {

    public record TrackPoint(double lat, double lon, LocalDateTime recordedAt, LocationSource source) {
    }
}
