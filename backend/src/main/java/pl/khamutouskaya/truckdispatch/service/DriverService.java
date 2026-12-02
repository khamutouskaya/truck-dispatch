package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;
import pl.khamutouskaya.truckdispatch.domain.DriverLocation;
import pl.khamutouskaya.truckdispatch.domain.DriverStatus;
import pl.khamutouskaya.truckdispatch.domain.LocationSource;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.dto.DriverLocationRequest;
import pl.khamutouskaya.truckdispatch.dto.DriverRequest;
import pl.khamutouskaya.truckdispatch.dto.DriverResponse;
import pl.khamutouskaya.truckdispatch.dto.DriverStatusRequest;
import pl.khamutouskaya.truckdispatch.dto.DriverVehicleRequest;
import pl.khamutouskaya.truckdispatch.dto.DriverVehicleResponse;
import pl.khamutouskaya.truckdispatch.dto.MyProfileResponse;
import pl.khamutouskaya.truckdispatch.dto.TransportOrderResponse;
import pl.khamutouskaya.truckdispatch.dto.VehicleResponse;
import pl.khamutouskaya.truckdispatch.exception.ConflictException;
import pl.khamutouskaya.truckdispatch.exception.ErrorCode;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;
import pl.khamutouskaya.truckdispatch.repository.DriverLocationRepository;
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.repository.VehicleRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DriverService {

    private static final Sort BY_NAME = Sort.by("lastName", "firstName");
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));
    private static final Set<OrderStatus> ACTIVE_ORDER_STATUSES = Set.of(OrderStatus.ASSIGNED, OrderStatus.IN_PROGRESS);

    private final DriverRepository driverRepository;
    private final DriverLocationRepository driverLocationRepository;
    private final VehicleRepository vehicleRepository;
    private final TransportOrderRepository transportOrderRepository;

    public List<DriverResponse> findAll(DriverStatus status) {
        List<Driver> drivers = status == null
                ? driverRepository.findAll(BY_NAME)
                : driverRepository.findByStatus(status, BY_NAME);
        return drivers.stream()
                .map(DriverResponse::from)
                .toList();
    }

    public DriverResponse findById(Long id) {
        return DriverResponse.from(getDriver(id));
    }

    @Transactional
    public DriverResponse create(DriverRequest request) {
        Driver driver = new Driver();
        applyRequest(driver, request);
        return DriverResponse.from(driverRepository.save(driver));
    }

    @Transactional
    public DriverResponse update(Long id, DriverRequest request) {
        Driver driver = getDriver(id);
        applyRequest(driver, request);
        return DriverResponse.from(driver);
    }

    @Transactional
    public DriverResponse updateLocation(Long id, DriverLocationRequest request) {
        Driver driver = getDriver(id);
        if (transportOrderRepository.existsByAssignedDriverIdAndStatusIn(id, ACTIVE_ORDER_STATUSES)) {
            throw new ConflictException(ErrorCode.LOCATION_LOCKED_DURING_ORDER,
                    "Location cannot be changed during an active order (ASSIGNED or IN_PROGRESS): "
                            + "it is recorded by the simulator and used to learn travel times",
                    Map.of("driverName", driver.getFullName()));
        }
        recordManualLocation(driver, request);
        return DriverResponse.from(driver);
    }

    public MyProfileResponse findMyProfile(Long driverId) {
        Driver driver = getDriver(driverId);
        VehicleResponse vehicle = vehicleRepository.findByDriverId(driverId).map(VehicleResponse::from).orElse(null);
        return new MyProfileResponse(DriverResponse.from(driver), vehicle);
    }

    public List<TransportOrderResponse> findMyOrders(Long driverId) {
        getDriver(driverId);
        String registration = vehicleRepository.findByDriverId(driverId)
                .map(Vehicle::getRegistrationNumber)
                .orElse(null);
        return transportOrderRepository.findByAssignedDriverId(driverId, NEWEST_FIRST).stream()
                .map(order -> TransportOrderResponse.from(order, registration))
                .toList();
    }

    @Transactional
    public DriverResponse updateMyLocation(Long driverId, DriverLocationRequest request) {
        return updateLocation(driverId, request);
    }

    private void recordManualLocation(Driver driver, DriverLocationRequest request) {
        driver.setCurrentLat(request.lat());
        driver.setCurrentLon(request.lon());
        driver.setLocationSource(LocationSource.MANUAL);
        driver.setLocationUpdatedAt(LocalDateTime.now());

        DriverLocation location = new DriverLocation();
        location.setDriver(driver);
        location.setLat(request.lat());
        location.setLon(request.lon());
        location.setRecordedAt(driver.getLocationUpdatedAt());
        location.setSource(LocationSource.MANUAL);
        driverLocationRepository.save(location);
    }

    @Transactional
    public DriverVehicleResponse assignVehicle(Long id, DriverVehicleRequest request) {
        Driver driver = getDriver(id);
        if (transportOrderRepository.existsByAssignedDriverIdAndStatusIn(id, ACTIVE_ORDER_STATUSES)) {
            throw new ConflictException(ErrorCode.VEHICLE_LOCKED_DURING_ORDER,
                    "Vehicle cannot be changed during an active order (ASSIGNED or IN_PROGRESS)",
                    Map.of("driverName", driver.getFullName()));
        }
        Vehicle vehicle = request.vehicleId() == null ? null : vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new NotFoundException("Vehicle", request.vehicleId()));
        if (vehicle != null && vehicle.getDriver() != null && !vehicle.getDriver().getId().equals(id)) {
            throw new ConflictException(ErrorCode.VEHICLE_HAS_OTHER_DRIVER,
                    "Vehicle " + vehicle.getRegistrationNumber() + " is already driven by another driver",
                    Map.of("registrationNumber", vehicle.getRegistrationNumber(),
                            "driverName", vehicle.getDriver().getFullName()));
        }

        vehicleRepository.findByDriverId(id)
                .filter(current -> vehicle == null || !current.getId().equals(vehicle.getId()))
                .ifPresent(current -> {
                    current.setDriver(null);
                    vehicleRepository.flush();
                });
        if (vehicle != null) {
            vehicle.setDriver(driver);
        }
        return new DriverVehicleResponse(driver.getId(), vehicle == null ? null : VehicleResponse.from(vehicle));
    }

    @Transactional
    public DriverResponse updateStatus(Long id, DriverStatusRequest request) {
        Driver driver = getDriver(id);
        driver.setStatus(request.status());
        return DriverResponse.from(driver);
    }

    @Transactional
    public void delete(Long id) {
        Driver driver = getDriver(id);

        if (transportOrderRepository.existsByAssignedDriverIdAndStatusIn(id, ACTIVE_ORDER_STATUSES)) {
            throw new ConflictException(ErrorCode.DRIVER_HAS_ACTIVE_ORDERS,
                    "Driver with id " + id + " has active orders (ASSIGNED or IN_PROGRESS)",
                    Map.of("driverName", driver.getFullName()));
        }
        if (transportOrderRepository.existsByAssignedDriverId(id)) {
            throw new ConflictException(ErrorCode.DRIVER_HAS_ORDER_HISTORY,
                    "Driver with id " + id + " has order history and cannot be deleted; set status OFF_DUTY instead",
                    Map.of("driverName", driver.getFullName()));
        }

        vehicleRepository.findByDriverId(id).ifPresent(vehicle -> vehicle.setDriver(null));
        driverRepository.delete(driver);
    }

    private Driver getDriver(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Driver", id));
    }

    private void applyRequest(Driver driver, DriverRequest request) {
        driver.setFirstName(request.firstName());
        driver.setLastName(request.lastName());
        driver.setPhone(blankToNull(request.phone()));
        driver.setBirthDate(request.birthDate());
        driver.setPesel(blankToNull(request.pesel()));
        driver.setIdDocumentNumber(blankToNull(request.idDocumentNumber()));
        driver.setAddress(blankToNull(request.address()));
        driver.setEmail(blankToNull(request.email()));
        driver.setLicenseNumber(blankToNull(request.licenseNumber()));
        driver.setLicenseCategories(blankToNull(request.licenseCategories()));
        driver.setLicenseValidUntil(request.licenseValidUntil());
        driver.setDriverCardNumber(blankToNull(request.driverCardNumber()));
        driver.setDriverCardValidUntil(request.driverCardValidUntil());
        driver.setMedicalValidUntil(request.medicalValidUntil());
        driver.setQualificationValidUntil(request.qualificationValidUntil());
        driver.setAdr(Boolean.TRUE.equals(request.adr()));
        driver.setAdrValidUntil(Boolean.TRUE.equals(request.adr()) ? request.adrValidUntil() : null);
        driver.setHiredAt(request.hiredAt());
        driver.setEmergencyContactName(blankToNull(request.emergencyContactName()));
        driver.setEmergencyContactPhone(blankToNull(request.emergencyContactPhone()));
        driver.setNotes(blankToNull(request.notes()));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
