package pl.khamutouskaya.truckdispatch.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record DriverRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 50, message = "First name must be at most 50 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 50, message = "Last name must be at most 50 characters")
        String lastName,

        @Size(max = 20, message = "Phone must be at most 20 characters")
        String phone,

        @Past(message = "Birth date must be in the past")
        LocalDate birthDate,

        @Pattern(regexp = "^[0-9]{11}$", message = "PESEL must have exactly 11 digits")
        String pesel,

        @Size(max = 20, message = "ID document number must be at most 20 characters")
        String idDocumentNumber,

        @Size(max = 200, message = "Address must be at most 200 characters")
        String address,

        @Email(message = "E-mail must be a valid address")
        @Size(max = 100, message = "E-mail must be at most 100 characters")
        String email,

        @Size(max = 20, message = "License number must be at most 20 characters")
        String licenseNumber,

        @Size(max = 30, message = "License categories must be at most 30 characters")
        String licenseCategories,

        LocalDate licenseValidUntil,

        @Size(max = 20, message = "Driver card number must be at most 20 characters")
        String driverCardNumber,

        LocalDate driverCardValidUntil,

        LocalDate medicalValidUntil,

        LocalDate qualificationValidUntil,

        Boolean adr,

        LocalDate adrValidUntil,

        @PastOrPresent(message = "Hire date must not be in the future")
        LocalDate hiredAt,

        @Size(max = 100, message = "Emergency contact name must be at most 100 characters")
        String emergencyContactName,

        @Size(max = 20, message = "Emergency contact phone must be at most 20 characters")
        String emergencyContactPhone,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {
}
