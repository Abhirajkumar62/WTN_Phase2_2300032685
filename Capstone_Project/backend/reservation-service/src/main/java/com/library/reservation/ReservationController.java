package com.library.reservation;

import com.library.common.dto.Dtos.IssueDto;
import com.library.common.dto.Dtos.ReservationDto;
import com.library.common.dto.Requests.ReservationRequest;
import com.library.common.entity.*;
import com.library.common.exception.ApiException;
import com.library.common.repository.BookRepository;
import com.library.common.repository.IssueRepository;
import com.library.common.repository.ReservationRepository;
import com.library.common.repository.UserRepository;
import com.library.common.security.AuthPrincipal;
import com.library.common.security.CurrentUser;
import com.library.common.util.Circulation;
import com.library.common.util.LibraryRules;
import com.library.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private static final List<ReservationStatus> ACTIVE =
            List.of(ReservationStatus.PENDING, ReservationStatus.APPROVED);

    private final ReservationRepository reservations;
    private final BookRepository books;
    private final UserRepository users;
    private final IssueRepository issues;
    private final Circulation circulation;

    public ReservationController(ReservationRepository reservations, BookRepository books,
                                 UserRepository users, IssueRepository issues, Circulation circulation) {
        this.reservations = reservations;
        this.books = books;
        this.users = users;
        this.issues = issues;
        this.circulation = circulation;
    }

    @GetMapping
    public ApiResponse<List<ReservationDto>> list(@RequestParam(required = false) String status) {
        AuthPrincipal principal = CurrentUser.get();
        List<Reservation> result = principal.isAdmin()
                ? reservations.findAllByOrderByReservationDateDescIdDesc()
                : reservations.findByUserIdOrderByReservationDateDescIdDesc(principal.userId());
        if (status != null && !status.isBlank()) {
            String wanted = status.trim().toUpperCase();
            result = result.stream().filter(r -> r.getStatus().name().equals(wanted)).toList();
        }
        return ApiResponse.ok(result.stream().map(ReservationDto::from).toList());
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<ReservationDto>> reserve(@Valid @RequestBody ReservationRequest req) {
        AuthPrincipal principal = CurrentUser.get();
        User user = users.findById(principal.userId())
                .orElseThrow(() -> ApiException.notFound("Member not found"));
        if (!user.isActive()) {
            throw ApiException.badRequest("This member account is deactivated");
        }
        Book book = books.findById(req.bookId())
                .orElseThrow(() -> ApiException.notFound("Book not found"));
        if (reservations.existsByUserIdAndBookIdAndStatusIn(user.getId(), book.getId(), ACTIVE)) {
            throw ApiException.conflict("You already have an active reservation for this book");
        }
        if (issues.existsByUserIdAndBookIdAndStatus(user.getId(), book.getId(), IssueStatus.ISSUED)) {
            throw ApiException.conflict("You already have this book issued");
        }
        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setBook(book);
        reservation.setReservationDate(LocalDate.now());
        reservation.setStatus(ReservationStatus.PENDING);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(ReservationDto.from(reservations.save(reservation)),
                        "Book reserved. The librarian will approve it, then you can collect it from the desk"));
    }

    @PatchMapping("/{id}/cancel")
    @Transactional
    public ApiResponse<ReservationDto> cancel(@PathVariable Long id) {
        AuthPrincipal principal = CurrentUser.get();
        Reservation reservation = find(id);
        if (!principal.isAdmin() && !reservation.getUser().getId().equals(principal.userId())) {
            throw ApiException.forbidden("You can only cancel your own reservations");
        }
        if (!ACTIVE.contains(reservation.getStatus())) {
            throw ApiException.badRequest("Only pending or approved reservations can be cancelled");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);
        return ApiResponse.ok(ReservationDto.from(reservations.save(reservation)), "Reservation cancelled");
    }

    @PatchMapping("/{id}/approve")
    @Transactional
    public ApiResponse<ReservationDto> approve(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Reservation reservation = find(id);
        if (reservation.getStatus() != ReservationStatus.PENDING) {
            throw ApiException.badRequest("Only pending reservations can be approved");
        }
        reservation.setStatus(ReservationStatus.APPROVED);
        reservation.setPickupDeadline(LocalDate.now().plusDays(LibraryRules.PICKUP_WINDOW_DAYS));
        return ApiResponse.ok(ReservationDto.from(reservations.save(reservation)),
                "Reservation approved. Member can collect within 3 days");
    }

    @PatchMapping("/{id}/reject")
    @Transactional
    public ApiResponse<ReservationDto> reject(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Reservation reservation = find(id);
        if (!ACTIVE.contains(reservation.getStatus())) {
            throw ApiException.badRequest("Only pending or approved reservations can be rejected");
        }
        reservation.setStatus(ReservationStatus.REJECTED);
        return ApiResponse.ok(ReservationDto.from(reservations.save(reservation)), "Reservation rejected");
    }

    @PostMapping("/{id}/collect")
    @Transactional
    public ApiResponse<Map<String, Object>> collect(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Reservation reservation = find(id);
        if (!ACTIVE.contains(reservation.getStatus())) {
            throw ApiException.badRequest("Only pending or approved reservations can be collected");
        }
        Issue issue = circulation.createIssue(
                reservation.getUser().getId(), reservation.getBook().getId(), null);
        reservation.setStatus(ReservationStatus.COLLECTED);
        reservations.save(reservation);
        return ApiResponse.ok(Map.of(
                        "reservation", ReservationDto.from(reservation),
                        "issue", IssueDto.from(issue)),
                "Book collected and issued. Due date: " + issue.getDueDate());
    }

    private Reservation find(Long id) {
        return reservations.findById(id).orElseThrow(() -> ApiException.notFound("Reservation not found"));
    }
}
