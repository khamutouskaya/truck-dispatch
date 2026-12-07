package pl.khamutouskaya.truckdispatch.algorithm.graph;

public record RouteStart(double offsetKm, double offsetMin) {

    public static final RouteStart ZERO = new RouteStart(0, 0);

    public RouteStart {
        if (offsetKm < 0 || offsetMin < 0) {
            throw new IllegalArgumentException("Start offset must be non-negative");
        }
    }
}
