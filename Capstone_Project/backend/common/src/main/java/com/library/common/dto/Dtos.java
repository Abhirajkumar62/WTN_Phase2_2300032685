package com.library.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.library.common.entity.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/** Response DTOs. Jackson SNAKE_CASE naming produces the frontend's snake_case JSON. */
public final class Dtos {

    private Dtos() {
    }

    public record UserDto(Long id, String name, String email, String role, String phone,
                          String department, String memberId,
                          @JsonProperty("is_active") boolean active,
                          LocalDateTime createdAt) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole().name(),
                    u.getPhone(), u.getDepartment(), u.getMemberId(), u.isActive(), u.getCreatedAt());
        }
    }

    public record CategoryDto(Long id, String name, String description) {
        public static CategoryDto from(Category c) {
            return new CategoryDto(c.getId(), c.getName(), c.getDescription());
        }
    }

    public record BookDto(Long id, String title, String author, String isbn,
                          Long categoryId, String categoryName, String publisher,
                          Integer publishedYear, int totalCopies, int availableCopies,
                          String description, String coverUrl, String shelfLocation) {
        public static BookDto from(Book b) {
            return new BookDto(b.getId(), b.getTitle(), b.getAuthor(), b.getIsbn(),
                    b.getCategory() != null ? b.getCategory().getId() : null,
                    b.getCategory() != null ? b.getCategory().getName() : null,
                    b.getPublisher(), b.getPublishedYear(), b.getTotalCopies(),
                    b.getAvailableCopies(), b.getDescription(), b.getCoverUrl(), b.getShelfLocation());
        }
    }

    public record IssueDto(Long id, Long userId, String userName, String userEmail,
                           Long bookId, String bookTitle, String author,
                           LocalDate issueDate, LocalDate dueDate, LocalDate returnDate,
                           String status, BigDecimal fineAmount, int renewedCount) {
        public static IssueDto from(Issue i) {
            String status = i.getStatus().name();
            if (i.getStatus() == IssueStatus.ISSUED && i.getDueDate().isBefore(LocalDate.now())) {
                status = "OVERDUE";
            }
            return new IssueDto(i.getId(), i.getUser().getId(), i.getUser().getName(),
                    i.getUser().getEmail(), i.getBook().getId(), i.getBook().getTitle(),
                    i.getBook().getAuthor(), i.getIssueDate(), i.getDueDate(), i.getReturnDate(),
                    status, i.getFineAmount(), i.getRenewedCount());
        }
    }

    /** Issue fields plus the fine created on return (fine_amount number + fine object). */
    public record ReturnDto(Long id, Long userId, String userName, String userEmail,
                            Long bookId, String bookTitle, String author,
                            LocalDate issueDate, LocalDate dueDate, LocalDate returnDate,
                            String status, BigDecimal fineAmount, int renewedCount,
                            FineDto fine) {
        public static ReturnDto of(Issue i, Fine fine) {
            IssueDto d = IssueDto.from(i);
            return new ReturnDto(d.id(), d.userId(), d.userName(), d.userEmail(), d.bookId(),
                    d.bookTitle(), d.author(), d.issueDate(), d.dueDate(), d.returnDate(),
                    d.status(), d.fineAmount(), d.renewedCount(),
                    fine != null ? FineDto.from(fine) : null);
        }
    }

    public record ReservationDto(Long id, Long userId, String userName, String userEmail,
                                 Long bookId, String bookTitle, String author,
                                 LocalDate reservationDate, LocalDate pickupDeadline, String status) {
        public static ReservationDto from(Reservation r) {
            return new ReservationDto(r.getId(), r.getUser().getId(), r.getUser().getName(),
                    r.getUser().getEmail(), r.getBook().getId(), r.getBook().getTitle(),
                    r.getBook().getAuthor(), r.getReservationDate(), r.getPickupDeadline(),
                    r.getStatus().name());
        }
    }

    public record FineDto(Long id, Long userId, String userName, String userEmail,
                          Long issueId, String bookTitle, BigDecimal amount, int daysOverdue,
                          String status, LocalDateTime paidAt, LocalDateTime createdAt) {
        public static FineDto from(Fine f) {
            return new FineDto(f.getId(), f.getUser().getId(), f.getUser().getName(),
                    f.getUser().getEmail(), f.getIssue().getId(),
                    f.getIssue().getBook().getTitle(), f.getAmount(), f.getDaysOverdue(),
                    f.getStatus().name(), f.getPaidAt(), f.getCreatedAt());
        }
    }
}
