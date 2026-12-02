package pl.khamutouskaya.truckdispatch.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.Driver;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;
import pl.khamutouskaya.truckdispatch.dto.VehicleRequest;
import pl.khamutouskaya.truckdispatch.dto.VehicleResponse;
import pl.khamutouskaya.truckdispatch.exception.ConflictException;
import pl.khamutouskaya.truckdispatch.exception.ErrorCode;
import pl.khamutouskaya.truckdispatch.exception.NotFoundException;
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.repository.VehicleRepository;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VehicleService {

    private static final Set<OrderStatus> ACTIVE_ORDER_STATUSES = Set.of(OrderStatus.ASSIGNED, OrderStatus.IN_PROGRESS);

    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final TransportOrderRepository transportOrderRepository;

    public List<VehicleResponse> findAll() {
        return vehicleRepository.findAll(Sort.by("registrationNumber")).stream()
                .map(VehicleResponse::from)
                .toList();
    }

    public VehicleResponse findById(Long id) {
        return VehicleResponse.from(getVehicle(id));
    }

    @Transactional
    public VehicleResponse create(VehicleRequest request) {
        if (vehicleRepository.existsByRegistrationNumber(request.registrationNumber())) {
            throw duplicateRegistration(request.registrationNumber());
        }
        Vehicle vehicle = new Vehicle();
        applyRequest(vehicle, request);
        return VehicleResponse.from(vehicleRepository.save(vehicle));
    }

    @Transactional
    public VehicleResponse update(Long id, VehicleRequest request) {
        Vehicle vehicle = getVehicle(id);
        if (vehicleRepository.existsByRegistrationNumberAndIdNot(request.registrationNumber(), id)) {
            throw duplicateRegistration(request.registrationNumber());
        }
        checkDriverChangeAllowed(vehicle, request.driverId());
        applyRequest(vehicle, request);
        return VehicleResponse.from(vehicle);
    }

    @Transactional
    public void delete(Long id) {
        vehicleRepository.delete(getVehicle(id));
    }

    private void checkDriverChangeAllowed(Vehicle vehicle, Long newDriverId) {
        Driver current = vehicle.getDriver();
        Long currentId = current == null ? null : current.getId();
        if (Objects.equals(currentId, newDriverId)) {
            return;
        }
        rejectIfOnActiveOrder(currentId);
        rejectIfOnActiveOrder(newDriverId);
    }

    private void rejectIfOnActiveOrder(Long driverId) {
        if (driverId == null || !transportOrderRepository.existsByAssignedDriverIdAndStatusIn(driverId, ACTIVE_ORDER_STATUSES)) {
            return;
        }
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new NotFoundException("Driver", driverId));
        throw new ConflictException(ErrorCode.VEHICLE_LOCKED_DURING_ORDER,
                "Vehicle driver cannot be changed while the driver has an active order (ASSIGNED or IN_PROGRESS)",
                Map.of("driverName", driver.getFullName()));
    }

    private Vehicle getVehicle(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vehicle", id));
    }

    private void applyRequest(Vehicle vehicle, VehicleRequest request) {
        vehicle.setRegistrationNumber(request.registrationNumber());
        vehicle.setType(request.type());
        vehicle.setCapacityKg(request.capacityKg());
        vehicle.setVolumeM3(request.volumeM3());
        vehicle.setHeightM(request.heightM());
        vehicle.setEmptyWeightKg(request.emptyWeightKg());
        vehicle.setDriver(resolveDriver(vehicle, request.driverId()));
        vehicle.setVin(blankToNull(request.vin()));
        vehicle.setBrand(blankToNull(request.brand()));
        vehicle.setModel(blankToNull(request.model()));
        vehicle.setProductionYear(request.productionYear());
        vehicle.setInspectionValidUntil(request.inspectionValidUntil());
        vehicle.setInsuranceValidUntil(request.insuranceValidUntil());
        vehicle.setTachographValidUntil(request.tachographValidUntil());
        vehicle.setMileageKm(request.mileageKm());
        vehicle.setNextServiceDate(request.nextServiceDate());
        vehicle.setNotes(blankToNull(request.notes()));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Driver resolveDriver(Vehicle vehicle, Long driverId) {
        if (driverId == null) {
            return null;
        }
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new NotFoundException("Driver", driverId));

        vehicleRepository.findByDriverId(driverId)
                .filter(other -> !other.getId().equals(vehicle.getId()))
                .ifPresent(other -> {
                    throw new ConflictException(ErrorCode.DRIVER_ALREADY_HAS_VEHICLE,
                            "Driver with id " + driverId + " already has vehicle " + other.getRegistrationNumber(),
                            Map.of("driverName", driver.getFullName(),
                                    "registrationNumber", other.getRegistrationNumber()));
                });
        return driver;
    }

    private ConflictException duplicateRegistration(String registrationNumber) {
        return new ConflictException(ErrorCode.REGISTRATION_NUMBER_TAKEN,
                "Vehicle with registration number " + registrationNumber + " already exists",
                Map.of("registrationNumber", registrationNumber));
    }
}
