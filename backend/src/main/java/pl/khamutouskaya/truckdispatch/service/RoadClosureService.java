package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.graph.ClosureSchedule;
import pl.khamutouskaya.truckdispatch.algorithm.graph.EdgeClosure;
import pl.khamutouskaya.truckdispatch.algorithm.graph.GraphEdge;
import pl.khamutouskaya.truckdispatch.algorithm.graph.RoadGraph;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.RoadClosure;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureCreatedResponse;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureCreatedResponse.AffectedOrder;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureRequest;
import pl.khamutouskaya.truckdispatch.dto.RoadClosureResponse;
import pl.khamutouskaya.truckdispatch.exception.ConflictException;
import pl.khamutouskaya.truckdispatch.exception.ErrorCode;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;
import pl.khamutouskaya.truckdispatch.repository.OrderRouteEdgeRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadClosureRepository;
import pl.khamutouskaya.truckdispatch.repository.RoadEdgeRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoadClosureService {

    private final RoadClosureRepository roadClosureRepository;
    private final RoadEdgeRepository roadEdgeRepository;
    private final OrderRouteEdgeRepository orderRouteEdgeRepository;
    private final RoadGraphService roadGraphService;

    public List<RoadClosureResponse> findAll(boolean activeOnly) {
        LocalDateTime now = LocalDateTime.now();
        List<RoadClosure> closures = activeOnly
                ? roadClosureRepository.findByStartAtLessThanEqualAndEndAtAfterOrderByStartAtAscIdAsc(now, now)
                : roadClosureRepository.findAllByOrderByStartAtAscIdAsc();
        return closures.stream().map(c -> RoadClosureResponse.from(c, now)).toList();
    }

    @Transactional
    public RoadClosureCreatedResponse create(RoadClosureRequest request) {
        if (!request.endAt().isAfter(request.startAt())) {
            throw new ConflictException(ErrorCode.CLOSURE_END_NOT_AFTER_START,
                    "Closure end must be after its start",
                    Map.of("startAt", request.startAt().toString(), "endAt", request.endAt().toString()));
        }
        RoadEdge edge = roadEdgeRepository.findById(request.edgeId())
                .orElseThrow(() -> new NotFoundException("Road edge", request.edgeId()));

        RoadClosure closure = new RoadClosure();
        closure.setEdge(edge);
        closure.setStartAt(request.startAt());
        closure.setEndAt(request.endAt());
        closure.setReason(request.reason() == null || request.reason().isBlank() ? null : request.reason().trim());
        RoadClosure saved = roadClosureRepository.save(closure);

        List<AffectedOrder> affected = orderRouteEdgeRepository
                .findOrdersUsingEdges(bothDirections(edge.getId()), OrderStatus.ASSIGNED).stream()
                .map(RoadClosureService::affectedOrder)
                .toList();
        return new RoadClosureCreatedResponse(RoadClosureResponse.from(saved, LocalDateTime.now()), affected);
    }

    @Transactional
    public void delete(Long id) {
        RoadClosure closure = roadClosureRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Road closure", id));
        roadClosureRepository.delete(closure);
    }

    public ClosureSchedule schedule(LocalDateTime departure) {
        List<EdgeClosure> closures = new ArrayList<>();
        for (RoadClosure closure : roadClosureRepository.findByEndAtAfter(departure)) {
            for (long edgeId : bothDirections(closure.getEdge().getId())) {
                closures.add(new EdgeClosure(edgeId, closure.getStartAt(), closure.getEndAt()));
            }
        }
        return new ClosureSchedule(departure, closures);
    }

    private Set<Long> bothDirections(long edgeId) {
        RoadGraph graph = roadGraphService.graph();
        for (var node : graph.nodes()) {
            for (GraphEdge edge : graph.outgoingEdges(node.id())) {
                if (edge.id() == edgeId) {
                    return graph.outgoingEdges(edge.toId()).stream()
                            .filter(back -> back.toId() == edge.fromId())
                            .findFirst()
                            .map(back -> Set.of(edgeId, back.id()))
                            .orElse(Set.of(edgeId));
                }
            }
        }
        return Set.of(edgeId);
    }

    private static AffectedOrder affectedOrder(TransportOrder order) {
        return new AffectedOrder(order.getId(), order.getLoadingNode().getName(), order.getUnloadingNode().getName(),
                order.getAssignedDriver() == null ? null : order.getAssignedDriver().getFullName());
    }
}
