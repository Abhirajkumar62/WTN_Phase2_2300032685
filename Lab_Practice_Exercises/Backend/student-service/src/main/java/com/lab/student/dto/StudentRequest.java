package com.lab.student.dto;
import jakarta.validation.constraints.*;
/** Request DTO with Bean Validation: name required, valid email, marks 0-100. */
public record StudentRequest(
 @NotBlank(message="Student name must not be empty") String studentName,
 @NotBlank @Email(message="Email must be valid") String email,
 @NotBlank(message="Department is required") String department,
 @Min(value=0,message="Marks must be between 0 and 100") @Max(value=100,message="Marks must be between 0 and 100") int marks,
 String city, String state, String pincode) {}
