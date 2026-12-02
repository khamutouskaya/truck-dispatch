package pl.khamutouskaya.truckdispatch.algorithm.graph;

class DijkstraRouteFinderTest extends RouteFinderContractTest {

    @Override
    protected RouteFinder finder() {
        return new DijkstraRouteFinder();
    }
}
