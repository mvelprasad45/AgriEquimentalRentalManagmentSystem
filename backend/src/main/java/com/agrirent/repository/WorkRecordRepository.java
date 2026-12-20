package com.agrirent.repository;

import com.agrirent.entity.WorkRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDate;

public interface WorkRecordRepository extends JpaRepository<WorkRecord, Long> {
    Optional<WorkRecord> findByBookingId(Long bookingId);
    List<WorkRecord> findByBookingOperatorId(Long operatorId);
    List<WorkRecord> findByBookingOperatorIdAndBookingBookingDateBetween(Long operatorId, LocalDate from, LocalDate to);
}
