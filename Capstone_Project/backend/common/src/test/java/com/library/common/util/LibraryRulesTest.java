package com.library.common.util;

import com.library.common.entity.Role;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LibraryRulesTest {

    @Test
    void noFineWhenReturnedOnOrBeforeDueDate() {
        LocalDate due = LocalDate.of(2026, 1, 15);
        assertEquals(0, LibraryRules.daysOverdue(due, due));
        assertEquals(0, LibraryRules.daysOverdue(due, due.minusDays(3)));
        assertEquals(0, LibraryRules.fineAmount(due, due, BigDecimal.TEN).compareTo(BigDecimal.ZERO));
    }

    @Test
    void fineIsTenRupeesPerOverdueDay() {
        LocalDate due = LocalDate.of(2026, 1, 15);
        assertEquals(5, LibraryRules.daysOverdue(due, due.plusDays(5)));
        assertEquals(0, LibraryRules.fineAmount(due, due.plusDays(5), BigDecimal.TEN)
                .compareTo(new BigDecimal("50")));
    }

    @Test
    void daysOverdueCountsAcrossMonths() {
        assertEquals(4, LibraryRules.daysOverdue(LocalDate.of(2026, 1, 30), LocalDate.of(2026, 2, 3)));
    }

    @Test
    void dueDaysByRole() {
        assertEquals(14, LibraryRules.dueDays(Role.STUDENT));
        assertEquals(30, LibraryRules.dueDays(Role.FACULTY));
        assertEquals(14, LibraryRules.dueDays(Role.ADMIN));
    }

    @Test
    void borrowingLimitsByRole() {
        assertEquals(3, LibraryRules.maxActiveIssues(Role.STUDENT));
        assertEquals(5, LibraryRules.maxActiveIssues(Role.FACULTY));
        assertEquals(5, LibraryRules.maxActiveIssues(Role.ADMIN));
    }
}
