package com.agrirent.repository;

import com.agrirent.entity.DieselRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DieselRecordRepository extends JpaRepository<DieselRecord, Long> {
    Page<DieselRecord> findAllByOrderByDateDesc(Pageable pageable);
    List<DieselRecord> findByDateBetween(LocalDate from, LocalDate to);
    List<DieselRecord> findByBookingId(Long bookingId);
    List<DieselRecord> findByEquipmentId(Long equipmentId);
}
