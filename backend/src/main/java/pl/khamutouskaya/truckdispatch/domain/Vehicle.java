package pl.khamutouskaya.truckdispatch.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "vehicle")
@Getter
@Setter
@NoArgsConstructor
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "registration_number", nullable = false, unique = true, length = 15)
    private String registrationNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private VehicleType type;

    @Column(name = "capacity_kg", nullable = false)
    private int capacityKg;

    @Column(name = "volume_m3", nullable = false)
    private double volumeM3;

    @Column(name = "height_m", nullable = false)
    private double heightM;

    @Column(name = "empty_weight_kg", nullable = false)
    private int emptyWeightKg;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id", unique = true)
    private Driver driver;

    @Column(name = "vin", length = 17)
    private String vin;

    @Column(name = "brand", length = 50)
    private String brand;

    @Column(name = "model", length = 50)
    private String model;

    @Column(name = "production_year")
    private Integer productionYear;

    @Column(name = "inspection_valid_until")
    private LocalDate inspectionValidUntil;

    @Column(name = "insurance_valid_until")
    private LocalDate insuranceValidUntil;

    @Column(name = "tachograph_valid_until")
    private LocalDate tachographValidUntil;

    @Column(name = "mileage_km")
    private Integer mileageKm;

    @Column(name = "next_service_date")
    private LocalDate nextServiceDate;

    @Column(name = "notes", length = 1000)
    private String notes;
}
