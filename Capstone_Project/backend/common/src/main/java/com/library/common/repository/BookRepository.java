package com.library.common.repository;

import com.library.common.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbn(String isbn);
    boolean existsByIsbn(String isbn);
    long countByCategoryId(Long categoryId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Book b WHERE b.id = :id")
    Optional<Book> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT b FROM Book b LEFT JOIN b.category c WHERE " +
           "(:categoryId IS NULL OR c.id = :categoryId) " +
           "AND (:availableOnly = false OR b.availableCopies > 0) " +
           "AND (:search = '' OR LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(b.author) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(COALESCE(c.name, '')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY b.title ASC")
    List<Book> search(@Param("search") String search,
                      @Param("categoryId") Long categoryId,
                      @Param("availableOnly") boolean availableOnly);

    @Query("SELECT COALESCE(SUM(b.totalCopies), 0) FROM Book b")
    long sumTotalCopies();

    @Query("SELECT COALESCE(SUM(b.availableCopies), 0) FROM Book b")
    long sumAvailableCopies();

    @Query("SELECT b, COUNT(i) FROM Book b LEFT JOIN Issue i ON i.book = b " +
           "GROUP BY b ORDER BY COUNT(i) DESC, b.title ASC")
    List<Object[]> popularBooks();
}
