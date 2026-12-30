package com.library.common.repository;

import com.library.common.entity.Reservation;
import com.library.common.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUserIdOrderByReservationDateDescIdDesc(Long userId);
    List<Reservation> findAllByOrderByReservationDateDescIdDesc();
    List<Reservation> findByUserIdAndStatusInOrderByReservationDateDescIdDesc(Long userId, Collection<ReservationStatus> statuses);
    boolean existsByUserIdAndBookIdAndStatusIn(Long userId, Long bookId, Collection<ReservationStatus> statuses);
    long countByBookIdAndStatusIn(Long bookId, Collection<ReservationStatus> statuses);
    long countByStatus(ReservationStatus status);
}
