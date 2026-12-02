package pl.khamutouskaya.truckdispatch.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;

import java.util.List;

public interface OrderRouteEdgeRepository extends JpaRepository<OrderRouteEdge, Long> {

    @EntityGraph(attributePaths = {"edge", "edge.fromNode", "edge.toNode"})
    List<OrderRouteEdge> findByOrderIdOrderBySeq(Long orderId);
}
