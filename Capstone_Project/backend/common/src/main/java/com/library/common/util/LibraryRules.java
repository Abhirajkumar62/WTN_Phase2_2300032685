package com.library.common.util;

import com.library.common.entity.Role;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/** Central business rules for circulation: due dates, borrowing limits and fines. */
public final class LibraryRules {

    public static final int RENEWAL_DAYS = 7;
    public static final int MAX_RENEWALS = 1;
    public static final int PICKUP_WINDOW_DAYS = 3;

    private LibraryRules() {
    }

    public static int dueDays(Role role) {
        return role == Role.FACULTY ? 30 : 14;
    }

    public static int maxActiveIssues(Role role) {
        return role == Role.STUDENT ? 3 : 5;
    }

    public static long daysOverdue(LocalDate dueDate, LocalDate returnDate) {
        if (dueDate == null || returnDate == null || !returnDate.isAfter(dueDate)) {
            return 0;
        }
        return ChronoUnit.DAYS.between(dueDate, returnDate);
    }

    public static BigDecimal fineAmount(LocalDate dueDate, LocalDate returnDate, BigDecimal finePerDay) {
        long days = daysOverdue(dueDate, returnDate);
        return finePerDay.multiply(BigDecimal.valueOf(days));
    }
}
