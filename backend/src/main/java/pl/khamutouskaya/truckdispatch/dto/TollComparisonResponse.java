package pl.khamutouskaya.truckdispatch.dto;

import pl.khamutouskaya.truckdispatch.domain.RouteMode;

import java.util.List;

public record TollComparisonResponse(
        RouteMode routeMode,
        RouteVariant withTolls,
        RouteVariant withoutTolls,
        Double extraDistanceKm,
        Double extraTimeMin,
        Double extraDistancePct
) {

    public record RouteVariant(double distanceKm, double timeMin, double tollDistanceKm, List<String> nodeNames) {
    }
}
