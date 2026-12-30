package com.library.common.util;

import com.library.common.entity.*;
import com.library.common.exception.ApiException;
import com.library.common.repository.BookRepository;
import com.library.common.repository.FineRepository;
import com.library.common.repository.IssueRepository;
import com.library.common.repository.UserRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Shared issue-creation logic with all borrowing rules, used by IssueService and ReservationService. */
@Component
public class Circulation {

    private final UserRepository users;
    private final BookRepository books;
    private final IssueRepository issues;
    private final FineRepository fines;

    public Circulation(UserRepository users, BookRepository books, IssueRepository issues, FineRepository fines) {
        this.users = users;
        this.books = books;
        this.issues = issues;
        this.fines = fines;
    }

    public void assertCanBorrow(User user) {
        if (!user.isActive()) {
            throw ApiException.badRequest("This member account is deactivated");
        }
        if (fines.existsByUserIdAndStatus(user.getId(), FineStatus.UNPAID)) {
            throw ApiException.badRequest("Member has unpaid fines. Please clear the fines before borrowing");
        }
        long active = issues.countByUserIdAndStatus(user.getId(), IssueStatus.ISSUED);
        if (active >= LibraryRules.maxActiveIssues(user.getRole())) {
            throw ApiException.badRequest("Borrowing limit reached (" + LibraryRules.maxActiveIssues(user.getRole()) + " books)");
        }
    }

    @Transactional
    public Issue createIssue(Long userId, Long bookId, Integer dueDaysOverride) {
        User user = users.findById(userId)
                .orElseThrow(() -> ApiException.notFound("Member not found"));
        assertCanBorrow(user);
        if (issues.existsByUserIdAndBookIdAndStatus(userId, bookId, IssueStatus.ISSUED)) {
            throw ApiException.conflict("Member already has this book issued");
        }
        Book book = books.findByIdForUpdate(bookId)
                .orElseThrow(() -> ApiException.notFound("Book not found"));
        if (book.getAvailableCopies() <= 0) {
            throw ApiException.conflict("No copies available for this book");
        }
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        books.save(book);

        int dueDays = (dueDaysOverride != null && dueDaysOverride > 0)
                ? dueDaysOverride : LibraryRules.dueDays(user.getRole());
        Issue issue = new Issue();
        issue.setUser(user);
        issue.setBook(book);
        issue.setIssueDate(LocalDate.now());
        issue.setDueDate(LocalDate.now().plusDays(dueDays));
        issue.setStatus(IssueStatus.ISSUED);
        issue.setRenewedCount(0);
        issue.setFineAmount(BigDecimal.ZERO);
        return issues.save(issue);
    }
}
