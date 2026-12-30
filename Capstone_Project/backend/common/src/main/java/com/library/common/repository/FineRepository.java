package com.library.common.repository;

import com.library.common.entity.Fine;
import com.library.common.entity.FineStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface FineRepository extends JpaRepository<Fine, Long> {
    List<Fine> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<Fine> findAllByOrderByCreatedAtDescIdDesc();
    boolean existsByUserIdAndStatus(Long userId, FineStatus status);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fine f WHERE f.status = :status")
    BigDecimal sumByStatus(@Param("status") FineStatus status);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fine f WHERE f.user.id = :userId AND f.status = :status")
    BigDecimal sumByUserAndStatus(@Param("userId") Long userId, @Param("status") FineStatus status);
}
