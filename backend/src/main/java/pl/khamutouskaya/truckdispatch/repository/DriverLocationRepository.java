package pl.khamutouskaya.truckdispatch.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.khamutouskaya.truckdispatch.domain.DriverLocation;

import java.util.List;
import java.util.Optional;

public interface DriverLocationRepository extends JpaRepository<DriverLocation, Long> {

    List<DriverLocation> findByOrderIdOrderByRecordedAtAscIdAsc(Long orderId);

    Optional<DriverLocation> findFirstByOrderIdOrderByRecordedAtAscIdAsc(Long orderId);

    Optional<DriverLocation> findFirstByOrderIdOrderByRecordedAtDescIdDesc(Long orderId);
}
