package com.library.issue;

import com.library.common.dto.Dtos.FineDto;
import com.library.common.dto.Dtos.IssueDto;
import com.library.common.dto.Dtos.ReservationDto;
import com.library.common.dto.Dtos.ReturnDto;
import com.library.common.dto.Requests.IssueRequest;
import com.library.common.entity.*;
import com.library.common.exception.ApiException;
import com.library.common.repository.*;
import com.library.common.security.AuthPrincipal;
import com.library.common.security.CurrentUser;
import com.library.common.util.Circulation;
import com.library.common.util.LibraryRules;
import com.library.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class IssueController {

    private final IssueRepository issues;
    private final BookRepository books;
    private final UserRepository users;
    private final FineRepository fines;
    private final ReservationRepository reservations;
    private final Circulation circulation;
    private final BigDecimal finePerDay;

    public IssueController(IssueRepository issues, BookRepository books, UserRepository users,
                           FineRepository fines, ReservationRepository reservations,
                           Circulation circulation,
                           @Value("${app.fine-per-day:10}") BigDecimal finePerDay) {
        this.issues = issues;
        this.books = books;
        this.users = users;
        this.fines = fines;
        this.reservations = reservations;
        this.circulation = circulation;
        this.finePerDay = finePerDay;
    }

    @GetMapping("/issues")
    public ApiResponse<List<IssueDto>> list(@RequestParam(required = false) String status,
                                            @RequestParam(defaultValue = "") String search) {
        AuthPrincipal principal = CurrentUser.get();
        Long userId = principal.isAdmin() ? null : principal.userId();
        List<IssueDto> result = issues.search(userId, search.trim()).stream().map(IssueDto::from).toList();
        if (status != null && !status.isBlank()) {
            String wanted = status.trim().toUpperCase();
            result = result.stream().filter(i -> i.status().equals(wanted)).toList();
        }
        return ApiResponse.ok(result);
    }

    @PostMapping("/issues")
    @Transactional
    public ResponseEntity<ApiResponse<IssueDto>> issue(@Valid @RequestBody IssueRequest req) {
        CurrentUser.requireAdmin();
        Issue issue = circulation.createIssue(req.userId(), req.bookId(), req.dueDays());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(IssueDto.from(issue), "Book issued successfully"));
    }

    @PostMapping("/issues/{id}/return")
    @Transactional
    public ApiResponse<ReturnDto> returnBook(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Issue issue = find(id);
        if (issue.getStatus() == IssueStatus.RETURNED) {
            throw ApiException.badRequest("This book has already been returned");
        }
        LocalDate today = LocalDate.now();
        issue.setReturnDate(today);
        issue.setStatus(IssueStatus.RETURNED);

        long daysOverdue = LibraryRules.daysOverdue(issue.getDueDate(), today);
        BigDecimal fineAmount = LibraryRules.fineAmount(issue.getDueDate(), today, finePerDay);
        issue.setFineAmount(fineAmount);
        issues.save(issue);

        Book book = books.findByIdForUpdate(issue.getBook().getId())
                .orElseThrow(() -> ApiException.notFound("Book not found"));
        book.setAvailableCopies(Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1));
        books.save(book);

        Fine fine = null;
        if (daysOverdue > 0) {
            fine = new Fine();
            fine.setUser(issue.getUser());
            fine.setIssue(issue);
            fine.setAmount(fineAmount);
            fine.setDaysOverdue((int) daysOverdue);
            fine.setStatus(FineStatus.UNPAID);
            fine = fines.save(fine);
        }
        String message = daysOverdue > 0
                ? "Book returned. Overdue fine of Rs " + fineAmount + " recorded"
                : "Book returned on time. Fine Rs 0";
        return ApiResponse.ok(ReturnDto.of(issue, fine), message);
    }

    @PostMapping("/issues/{id}/renew")
    @Transactional
    public ApiResponse<IssueDto> renew(@PathVariable Long id) {
        AuthPrincipal principal = CurrentUser.get();
        Issue issue = find(id);
        if (!principal.isAdmin() && !issue.getUser().getId().equals(principal.userId())) {
            throw ApiException.forbidden("You can only renew your own books");
        }
        if (issue.getStatus() == IssueStatus.RETURNED) {
            throw ApiException.badRequest("Returned books cannot be renewed");
        }
        if (issue.getDueDate().isBefore(LocalDate.now())) {
            throw ApiException.badRequest("Overdue books cannot be renewed. Please return the book");
        }
        if (issue.getRenewedCount() >= LibraryRules.MAX_RENEWALS) {
            throw ApiException.badRequest("This book has already been renewed once");
        }
        issue.setDueDate(issue.getDueDate().plusDays(LibraryRules.RENEWAL_DAYS));
        issue.setRenewedCount(issue.getRenewedCount() + 1);
        return ApiResponse.ok(IssueDto.from(issues.save(issue)), "Book renewed for 7 more days");
    }

    // ---- Reports ----
    @GetMapping("/reports/summary")
    public ApiResponse<Map<String, Object>> summary() {
        CurrentUser.requireAdmin();
        return ApiResponse.ok(summaryData());
    }

    @GetMapping("/reports/overdue")
    public ApiResponse<List<Map<String, Object>>> overdue() {
        CurrentUser.requireAdmin();
        LocalDate today = LocalDate.now();
        List<Map<String, Object>> result = issues.findOverdue(today).stream().map(issue -> {
            IssueDto d = IssueDto.from(issue);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", d.id());
            row.put("user_id", d.userId());
            row.put("user_name", d.userName());
            row.put("user_email", d.userEmail());
            row.put("book_id", d.bookId());
            row.put("book_title", d.bookTitle());
            row.put("author", d.author());
            row.put("issue_date", d.issueDate());
            row.put("due_date", d.dueDate());
            row.put("return_date", d.returnDate());
            row.put("status", d.status());
            row.put("fine_amount", LibraryRules.fineAmount(issue.getDueDate(), today, finePerDay));
            row.put("renewed_count", d.renewedCount());
            row.put("days_overdue", LibraryRules.daysOverdue(issue.getDueDate(), today));
            row.put("fine_if_returned_today", LibraryRules.fineAmount(issue.getDueDate(), today, finePerDay));
            return row;
        }).toList();
        return ApiResponse.ok(result);
    }

    @GetMapping("/reports/popular")
    public ApiResponse<List<Map<String, Object>>> popular() {
        CurrentUser.get();
        List<Map<String, Object>> result = books.popularBooks().stream().limit(10).map(row -> {
            Book book = (Book) row[0];
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", book.getId());
            item.put("title", book.getTitle());
            item.put("book_title", book.getTitle());
            item.put("author", book.getAuthor());
            item.put("isbn", book.getIsbn());
            item.put("category_name", book.getCategory() != null ? book.getCategory().getName() : null);
            item.put("available_copies", book.getAvailableCopies());
            item.put("total_copies", book.getTotalCopies());
            item.put("issue_count", ((Number) row[1]).longValue());
            return item;
        }).toList();
        return ApiResponse.ok(result);
    }

    @GetMapping("/reports/dashboard")
    public ApiResponse<Map<String, Object>> dashboard() {
        AuthPrincipal principal = CurrentUser.get();
        Long userId = principal.userId();
        List<Issue> active = issues.findByUserIdOrderByIssueDateDescIdDesc(userId).stream()
                .filter(i -> i.getStatus() == IssueStatus.ISSUED).toList();
        List<Reservation> myReservations = reservations.findByUserIdAndStatusInOrderByReservationDateDescIdDesc(
                userId, List.of(ReservationStatus.PENDING, ReservationStatus.APPROVED));
        List<Fine> unpaid = fines.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .filter(f -> f.getStatus() == FineStatus.UNPAID).toList();
        BigDecimal unpaidAmount = fines.sumByUserAndStatus(userId, FineStatus.UNPAID);
        LocalDate today = LocalDate.now();
        List<IssueDto> dueSoon = active.stream()
                .filter(i -> !i.getDueDate().isBefore(today) && !i.getDueDate().isAfter(today.plusDays(3)))
                .map(IssueDto::from).toList();

        Map<String, Object> data = new LinkedHashMap<>();
        if (principal.isAdmin()) {
            data.putAll(summaryData());
        }
        // Counts use plain field names the frontend renders directly; lists use *_list names.
        data.put("active_issues", principal.isAdmin() ? data.get("active_issues") : active.size());
        data.put("active_issues_count", active.size());
        data.put("active_issue_list", active.stream().map(IssueDto::from).toList());
        data.put("pending_reservations", principal.isAdmin() ? data.get("pending_reservations") : myReservations.size());
        data.put("pending_reservations_count", myReservations.size());
        data.put("reservation_list", myReservations.stream().map(ReservationDto::from).toList());
        data.put("unpaid_fines", principal.isAdmin() ? data.get("unpaid_fines") : unpaidAmount);
        data.put("unpaid_fines_amount", principal.isAdmin() ? data.get("unpaid_fines_amount") : unpaidAmount);
        data.put("unpaid_fine_list", unpaid.stream().map(FineDto::from).toList());
        data.put("due_soon", dueSoon);
        return ApiResponse.ok(data);
    }

    private Map<String, Object> summaryData() {
        BigDecimal unpaid = fines.sumByStatus(FineStatus.UNPAID);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("total_books", books.count());
        data.put("total_copies", books.sumTotalCopies());
        data.put("available_copies", books.sumAvailableCopies());
        data.put("total_users", users.count());
        data.put("students", users.countByRole(Role.STUDENT));
        data.put("faculty", users.countByRole(Role.FACULTY));
        data.put("active_issues", issues.countByStatus(IssueStatus.ISSUED));
        data.put("overdue_issues", issues.countOverdue(LocalDate.now()));
        data.put("overdue", issues.countOverdue(LocalDate.now()));
        data.put("pending_reservations", reservations.countByStatus(ReservationStatus.PENDING));
        data.put("unpaid_fines_amount", unpaid);
        data.put("unpaid_fines", unpaid);
        data.put("fines_collected", fines.sumByStatus(FineStatus.PAID));
        return data;
    }

    private Issue find(Long id) {
        return issues.findById(id).orElseThrow(() -> ApiException.notFound("Issue record not found"));
    }
}
