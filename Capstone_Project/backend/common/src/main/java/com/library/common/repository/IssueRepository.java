package com.library.common.repository;

import com.library.common.entity.Issue;
import com.library.common.entity.IssueStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByUserIdOrderByIssueDateDescIdDesc(Long userId);
    List<Issue> findAllByOrderByIssueDateDescIdDesc();
    long countByUserIdAndStatus(Long userId, IssueStatus status);
    long countByStatus(IssueStatus status);
    long countByBookIdAndStatus(Long bookId, IssueStatus status);
    boolean existsByUserIdAndBookIdAndStatus(Long userId, Long bookId, IssueStatus status);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.status = 'ISSUED' AND i.dueDate < :today")
    long countOverdue(@Param("today") LocalDate today);

    @Query("SELECT i FROM Issue i WHERE i.status = 'ISSUED' AND i.dueDate < :today ORDER BY i.dueDate ASC")
    List<Issue> findOverdue(@Param("today") LocalDate today);

    @Query("SELECT i FROM Issue i WHERE (:userId IS NULL OR i.user.id = :userId) " +
           "AND (:search = '' OR LOWER(i.book.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(i.book.author) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(i.user.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(i.user.email) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY i.issueDate DESC, i.id DESC")
    List<Issue> search(@Param("userId") Long userId, @Param("search") String search);
}
