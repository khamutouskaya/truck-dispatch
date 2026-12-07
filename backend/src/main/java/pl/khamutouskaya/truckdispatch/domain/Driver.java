package pl.khamutouskaya.truckdispatch.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "driver")
@Getter
@Setter
@NoArgsConstructor
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(name = "phone", length = 20)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private DriverStatus status = DriverStatus.AVAILABLE;

    @Column(name = "current_lat")
    private Double currentLat;

    @Column(name = "current_lon")
    private Double currentLon;

    @Column(name = "location_updated_at")
    private LocalDateTime locationUpdatedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "location_source", length = 20)
    private LocationSource locationSource;

    @Column(name = "driving_time_today_min", nullable = false)
    private int drivingTimeTodayMin = 0;

    @Column(name = "driving_time_week_min", nullable = false)
    private int drivingTimeWeekMin = 0;

    @Column(name = "continuous_driving_min", nullable = false)
    private int continuousDrivingMin = 0;

    @Column(name = "extended_days_week", nullable = false)
    private int extendedDaysWeek = 0;

    @Column(name = "driving_time_last_week_min", nullable = false)
    private int drivingTimeLastWeekMin = 0;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(name = "pesel", length = 11)
    private String pesel;

    @Column(name = "id_document_number", length = 20)
    private String idDocumentNumber;

    @Column(name = "address", length = 200)
    private String address;

    @Column(name = "email", length = 100)
    private String email;

    @Column(name = "license_number", length = 20)
    private String licenseNumber;

    @Column(name = "license_categories", length = 30)
    private String licenseCategories;

    @Column(name = "license_valid_until")
    private LocalDate licenseValidUntil;

    @Column(name = "driver_card_number", length = 20)
    private String driverCardNumber;

    @Column(name = "driver_card_valid_until")
    private LocalDate driverCardValidUntil;

    @Column(name = "medical_valid_until")
    private LocalDate medicalValidUntil;

    @Column(name = "qualification_valid_until")
    private LocalDate qualificationValidUntil;

    @Column(name = "adr", nullable = false)
    private boolean adr = false;

    @Column(name = "adr_valid_until")
    private LocalDate adrValidUntil;

    @Column(name = "hired_at")
    private LocalDate hiredAt;

    @Column(name = "emergency_contact_name", length = 100)
    private String emergencyContactName;

    @Column(name = "emergency_contact_phone", length = 20)
    private String emergencyContactPhone;

    @Column(name = "notes", length = 1000)
    private String notes;

    public String getFullName() {
        return firstName + " " + lastName;
    }
}
