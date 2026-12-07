package pl.khamutouskaya.truckdispatch.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;

import java.util.Collection;
import java.util.List;

public interface OrderRouteEdgeRepository extends JpaRepository<OrderRouteEdge, Long> {

    @EntityGraph(attributePaths = {"edge", "edge.fromNode", "edge.toNode"})
    List<OrderRouteEdge> findByOrderIdOrderBySeq(Long orderId);

    @Query("select o from TransportOrder o where o.status = :status and exists "
            + "(select 1 from OrderRouteEdge e where e.order = o and e.edge.id in :edgeIds) order by o.id")
    List<TransportOrder> findOrdersUsingEdges(@Param("edgeIds") Collection<Long> edgeIds,
                                              @Param("status") OrderStatus status);
}
