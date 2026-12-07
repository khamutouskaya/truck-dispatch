package pl.khamutouskaya.truckdispatch.dto;

import java.util.List;

public record RoadClosureCreatedResponse(RoadClosureResponse closure, List<AffectedOrder> affectedOrders) {

    public record AffectedOrder(Long id, String loadingNodeName, String unloadingNodeName, String driverName) {
    }
}
