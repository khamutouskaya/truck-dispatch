package pl.khamutouskaya.truckdispatch.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import pl.khamutouskaya.truckdispatch.domain.OrderStatus;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;
import pl.khamutouskaya.truckdispatch.domain.Vehicle;
import pl.khamutouskaya.truckdispatch.domain.VehicleType;
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.repository.VehicleRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DriverProfileApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private DriverRepository driverRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private TransportOrderRepository transportOrderRepository;

    private static final String FULL_PROFILE = """
            {"firstName": "Jan", "lastName": "Kowalski", "phone": "+48 501 234 567",
             "birthDate": "1980-05-14", "pesel": "80051412345", "idDocumentNumber": "ABC123456",
             "address": "ul. Marszałkowska 10/4, 00-590 Warszawa", "email": "jan@example.pl",
             "licenseNumber": "00123/15/1465", "licenseCategories": "C, C+E", "licenseValidUntil": "2030-05-14",
             "driverCardNumber": "PL1000000001", "driverCardValidUntil": "2027-03-01",
             "medicalValidUntil": "2027-09-30", "qualificationValidUntil": "2028-06-15",
             "adr": true, "adrValidUntil": "2028-01-31", "hiredAt": "2015-03-02",
             "emergencyContactName": "Anna Kowalska", "emergencyContactPhone": "+48 601 111 222",
             "notes": "Preferuje trasy krajowe"}
            """;

    private long freeVehicleId() {
        Vehicle vehicle = new Vehicle();
        vehicle.setRegistrationNumber("WZ 99999");
        vehicle.setType(VehicleType.TILT);
        vehicle.setCapacityKg(24_000);
        vehicle.setVolumeM3(90);
        vehicle.setHeightM(4.0);
        vehicle.setEmptyWeightKg(14_000);
        return vehicleRepository.saveAndFlush(vehicle).getId();
    }

    @Test
    void demoDriverHasProfileDataFromMigration() throws Exception {
        mockMvc.perform(get("/api/drivers/{id}", 1).with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pesel").value("80051412345"))
                .andExpect(jsonPath("$.address").value("ul. Marszałkowska 10/4, 00-590 Warszawa"))
                .andExpect(jsonPath("$.licenseCategories").value("C, C+E"))
                .andExpect(jsonPath("$.adr").value(false))
                .andExpect(jsonPath("$.hiredAt").value("2015-03-02"));
    }

    @Test
    void dispatcherSavesFullProfile() throws Exception {
        mockMvc.perform(put("/api/drivers/{id}", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(FULL_PROFILE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.adr").value(true))
                .andExpect(jsonPath("$.adrValidUntil").value("2028-01-31"))
                .andExpect(jsonPath("$.notes").value("Preferuje trasy krajowe"));
    }

    @Test
    void invalidPeselAndEmailAreRejected() throws Exception {
        String body = FULL_PROFILE.replace("80051412345", "123").replace("jan@example.pl", "not-an-email");
        mockMvc.perform(put("/api/drivers/{id}", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void onlyNameIsRequiredSoBasicFormStillWorks() throws Exception {
        mockMvc.perform(put("/api/drivers/{id}", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\": \"Jan\", \"lastName\": \"Kowalski\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.adr").value(false))
                .andExpect(jsonPath("$.pesel").isEmpty());
    }

    @Test
    void driverGetsFreeVehicleAndOldOneIsReleased() throws Exception {
        Vehicle old = vehicleRepository.findByDriverId(1L).orElseThrow();
        long freeId = freeVehicleId();

        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": " + freeId + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.driverId").value(1))
                .andExpect(jsonPath("$.vehicle.id").value(freeId));

        assertThat(vehicleRepository.findByDriverId(1L).orElseThrow().getId()).isEqualTo(freeId);
        assertThat(vehicleRepository.findById(old.getId()).orElseThrow().getDriver()).isNull();
    }

    @Test
    void vehicleCanBeUnlinked() throws Exception {
        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vehicle").isEmpty());

        assertThat(vehicleRepository.findByDriverId(1L)).isEmpty();
    }

    @Test
    void vehicleOfAnotherDriverIsRejected() throws Exception {
        long otherDriversVehicle = vehicleRepository.findByDriverId(2L).orElseThrow().getId();

        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": " + otherDriversVehicle + "}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VEHICLE_HAS_OTHER_DRIVER"))
                .andExpect(jsonPath("$.params.driverName").value("Piotr Nowak"));
    }

    @Test
    void vehicleCannotChangeDuringActiveOrder() throws Exception {
        TransportOrder order = transportOrderRepository.findAll().getFirst();
        order.setAssignedDriver(driverRepository.findById(1L).orElseThrow());
        order.setStatus(OrderStatus.IN_PROGRESS);
        transportOrderRepository.saveAndFlush(order);

        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": null}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VEHICLE_LOCKED_DURING_ORDER"));
    }

    @Test
    void unknownVehicleIs404AndDriverRoleHasNoAccess() throws Exception {
        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": 999999}"))
                .andExpect(status().isNotFound());
        mockMvc.perform(put("/api/drivers/{id}/vehicle", 1).with(TestAuth.driver(1, "jan.kowalski"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\": null}"))
                .andExpect(status().isForbidden());
    }
}
