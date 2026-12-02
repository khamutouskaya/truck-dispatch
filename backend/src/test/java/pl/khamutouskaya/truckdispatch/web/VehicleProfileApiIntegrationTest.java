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
import pl.khamutouskaya.truckdispatch.repository.DriverRepository;
import pl.khamutouskaya.truckdispatch.repository.TransportOrderRepository;
import pl.khamutouskaya.truckdispatch.repository.VehicleRepository;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class VehicleProfileApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private TransportOrderRepository transportOrderRepository;

    private Vehicle janVehicle() {
        return vehicleRepository.findByDriverId(1L).orElseThrow();
    }

    private String body(Long driverId, String vin) {
        return """
                {"registrationNumber": "WX 12345", "type": "TILT", "capacityKg": 24000, "volumeM3": 90,
                 "heightM": 4.0, "emptyWeightKg": 14500, "driverId": %s,
                 "vin": %s, "brand": "Scania", "model": "R 450", "productionYear": 2019,
                 "inspectionValidUntil": "2027-04-30", "insuranceValidUntil": "2027-01-14",
                 "tachographValidUntil": "2027-08-31", "mileageKm": 615000, "nextServiceDate": "2026-12-15",
                 "notes": "Nowe opony w listopadzie"}
                """.formatted(driverId, vin == null ? "null" : "\"" + vin + "\"");
    }

    @Test
    void demoVehicleHasProfileDataFromMigration() throws Exception {
        mockMvc.perform(get("/api/vehicles/{id}", janVehicle().getId()).with(TestAuth.dispatcher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vin").value("YS2R4X20005123451"))
                .andExpect(jsonPath("$.brand").value("Scania"))
                .andExpect(jsonPath("$.productionYear").value(2019))
                .andExpect(jsonPath("$.mileageKm").value(612000))
                .andExpect(jsonPath("$.inspectionValidUntil").value("2027-04-30"));
    }

    @Test
    void dispatcherSavesFullVehicleProfile() throws Exception {
        mockMvc.perform(put("/api/vehicles/{id}", janVehicle().getId()).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body(1L, "YS2R4X20005123451")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mileageKm").value(615000))
                .andExpect(jsonPath("$.notes").value("Nowe opony w listopadzie"));
    }

    @Test
    void invalidVinIsRejected() throws Exception {
        mockMvc.perform(put("/api/vehicles/{id}", janVehicle().getId()).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body(1L, "IOQ123")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void driverCannotBeChangedDuringActiveOrder() throws Exception {
        TransportOrder order = transportOrderRepository.findAll().getFirst();
        order.setAssignedDriver(driverRepository.findById(1L).orElseThrow());
        order.setStatus(OrderStatus.ASSIGNED);
        transportOrderRepository.saveAndFlush(order);

        mockMvc.perform(put("/api/vehicles/{id}", janVehicle().getId()).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body(null, null)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VEHICLE_LOCKED_DURING_ORDER"))
                .andExpect(jsonPath("$.params.driverName").value("Jan Kowalski"));

        mockMvc.perform(put("/api/vehicles/{id}", janVehicle().getId()).with(TestAuth.dispatcher())
                        .contentType(MediaType.APPLICATION_JSON).content(body(1L, null)))
                .andExpect(status().isOk());
    }
}
