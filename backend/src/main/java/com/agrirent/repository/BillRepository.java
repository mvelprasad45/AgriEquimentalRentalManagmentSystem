package com.agrirent.repository;

import com.agrirent.entity.Bill;
import com.agrirent.entity.DomainEnums.BillStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Page<Bill> findByBookingFarmerId(Long farmerId, Pageable pageable);
    Optional<Bill> findByIdAndBookingFarmerId(Long id, Long farmerId);
    Page<Bill> findByStatus(BillStatus status, Pageable pageable);
    List<Bill> findByStatusNot(BillStatus status);
    List<Bill> findByBookingFarmerId(Long farmerId);
    Optional<Bill> findByBookingId(Long bookingId);
}
