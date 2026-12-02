package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.OrderRouteEdge;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.dto.OrderRouteResponse;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;
import pl.khamutouskaya.truckdispatch.repository.OrderRouteEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;

import java.time.Duration;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderRouteService {

    private final TransportOrderRepository transportOrderRepository;
    private final OrderRouteEdgeRepository orderRouteEdgeRepository;
    private final EdgeGeometryReader edgeGeometryReader;

    public OrderRouteResponse findRoute(Long orderId) {
        TransportOrder order = transportOrderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order", orderId));
        List<OrderRouteResponse.Edge> edges = orderRouteEdgeRepository.findByOrderIdOrderBySeq(orderId).stream()
                .map(this::toEdge)
                .toList();
        return new OrderRouteResponse(order.getId(), order.getStatus(), edges, execution(order));
    }

    private OrderRouteResponse.Edge toEdge(OrderRouteEdge routeEdge) {
        RoadEdge edge = routeEdge.getEdge();
        List<double[]> line = edgeGeometryReader.read(edge).stream()
                .map(p -> new double[]{p.lat(), p.lon()})
                .toList();
        return new OrderRouteResponse.Edge(routeEdge.getSeq(), routeEdge.getLeg(), edge.getId(),
                edge.getFromNode().getName(), edge.getToNode().getName(), edge.getRoadType(), edge.getDistanceKm(),
                routeEdge.getPlannedTimeMin(), routeEdge.getBaseTimeMin(),
                routeEdge.getPlannedTimeMin() / routeEdge.getBaseTimeMin(),
                routeEdge.getActualTimeMin(), routeEdge.getDelayFactorBefore(), routeEdge.getDelayFactorAfter(),
                line);
    }

    private static OrderRouteResponse.Execution execution(TransportOrder order) {
        if (order.getFinishedAt() == null) {
            return null;
        }
        double durationMin = Duration.between(order.getStartedAt(), order.getFinishedAt()).toSeconds() / 60.0;
        return new OrderRouteResponse.Execution(order.getStartedAt(), order.getFinishedAt(), durationMin,
                order.getActualDistanceKm(), order.getBreakCount(), order.getRestCount());
    }
}
