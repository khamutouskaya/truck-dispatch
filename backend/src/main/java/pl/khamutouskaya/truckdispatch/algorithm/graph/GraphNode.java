package pl.khamutouskaya.truckdispatch.algorithm.graph;

public record GraphNode(
        long id,
        String name,
        double lat,
        double lon
) {
}
