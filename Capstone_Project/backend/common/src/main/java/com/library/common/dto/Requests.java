package com.library.common.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** Request payloads (snake_case JSON mapped via Jackson SNAKE_CASE naming). */
public final class Requests {

    private Requests() {
    }

    public record RegisterRequest(
            @NotBlank(message = "Name is required") String name,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Password is required") @Size(min = 6, message = "Password must be at least 6 characters") String password,
            String role,
            String phone,
            String department,
            String memberId) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Password is required") String password) {
    }

    public record UpdateProfileRequest(String name, String phone, String department) {
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required") String currentPassword,
            @NotBlank(message = "New password is required") @Size(min = 6, message = "Password must be at least 6 characters") String newPassword) {
    }

    public record AdminUpdateUserRequest(String name, String phone, String department,
                                         String role, Boolean isActive) {
    }

    public record BookRequest(
            @NotBlank(message = "Title is required") String title,
            @NotBlank(message = "Author is required") String author,
            @NotBlank(message = "ISBN is required") String isbn,
            Long categoryId,
            String publisher,
            Integer publishedYear,
            @Min(value = 0, message = "Total copies cannot be negative") Integer totalCopies,
            String description,
            String coverUrl,
            String shelfLocation) {
    }

    public record CategoryRequest(
            @NotBlank(message = "Category name is required") String name,
            String description) {
    }

    public record IssueRequest(
            @NotNull(message = "user_id is required") Long userId,
            @NotNull(message = "book_id is required") Long bookId,
            Integer dueDays) {
    }

    public record ReservationRequest(
            @NotNull(message = "book_id is required") Long bookId) {
    }
}
