package pl.khamutouskaya.truckdispatch.algorithm.graph;

public enum RouteAlgorithm {
    DIJKSTRA,
    ASTAR;

    public RouteFinder finder() {
        return switch (this) {
            case DIJKSTRA -> new DijkstraRouteFinder();
            case ASTAR -> new AStarRouteFinder();
        };
    }
}
