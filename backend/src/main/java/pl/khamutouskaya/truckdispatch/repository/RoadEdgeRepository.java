package pl.khamutouskaya.truckdispatch.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.khamutouskaya.truckdispatch.domain.RoadEdge;

import java.util.List;

public interface RoadEdgeRepository extends JpaRepository<RoadEdge, Long> {

    @Override
    @EntityGraph(attributePaths = {"fromNode", "toNode"})
    List<RoadEdge> findAll();
}
