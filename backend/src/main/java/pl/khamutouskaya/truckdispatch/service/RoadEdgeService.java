package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.algorithm.graph.EdgeTimeCalculator;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;
import pl.khamutouskaya.truckdispatch.dto.RoadEdgeResponse;
import pl.khamutouskaya.truckdispatch.repository.RoadEdgeRepository;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoadEdgeService {

    private final RoadEdgeRepository roadEdgeRepository;
    private final EdgeGeometryReader edgeGeometryReader;

    public List<RoadEdgeResponse> findAll() {
        return roadEdgeRepository.findAll().stream()
                .sorted(Comparator.comparing(RoadEdge::getId))
                .map(this::toResponse)
                .toList();
    }

    private RoadEdgeResponse toResponse(RoadEdge edge) {
        List<double[]> line = edgeGeometryReader.read(edge).stream()
                .map(p -> new double[]{p.lat(), p.lon()})
                .toList();
        return new RoadEdgeResponse(edge.getId(),
                edge.getFromNode().getId(), edge.getFromNode().getName(),
                edge.getToNode().getId(), edge.getToNode().getName(),
                edge.getDistanceKm(), edge.getRoadType(), edge.getTerrain(),
                edge.getMaxWeightT(), edge.getMaxHeightM(),
                edge.getAscentM(), edge.getDescentM(), edge.isToll(),
                baseTimeMin(edge, false), baseTimeMin(edge, true),
                edge.getDelayFactor(), line);
    }

    private static double baseTimeMin(RoadEdge edge, boolean loaded) {
        return EdgeTimeCalculator.baseTravelTimeMin(edge.getDistanceKm(), edge.getRoadType(), edge.getTerrain(), loaded);
    }
}
