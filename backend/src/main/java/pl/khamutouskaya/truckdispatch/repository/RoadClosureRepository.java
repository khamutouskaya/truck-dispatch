package pl.khamutouskaya.truckdispatch.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.khamutouskaya.truckdispatch.domain.RoadClosure;

import java.time.LocalDateTime;
import java.util.List;

public interface RoadClosureRepository extends JpaRepository<RoadClosure, Long> {

    @EntityGraph(attributePaths = {"edge", "edge.fromNode", "edge.toNode"})
    List<RoadClosure> findAllByOrderByStartAtAscIdAsc();

    @EntityGraph(attributePaths = {"edge", "edge.fromNode", "edge.toNode"})
    List<RoadClosure> findByStartAtLessThanEqualAndEndAtAfterOrderByStartAtAscIdAsc(LocalDateTime startLimit,
                                                                                   LocalDateTime endLimit);

    @EntityGraph(attributePaths = {"edge"})
    List<RoadClosure> findByEndAtAfter(LocalDateTime moment);
}
