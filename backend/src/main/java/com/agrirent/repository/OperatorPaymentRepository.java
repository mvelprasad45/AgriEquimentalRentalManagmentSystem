package com.agrirent.repository;

import com.agrirent.entity.OperatorPayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OperatorPaymentRepository extends JpaRepository<OperatorPayment, Long> {
    Page<OperatorPayment> findAllByOrderByPeriodStartDesc(Pageable pageable);
    java.util.List<OperatorPayment> findByOperatorId(Long operatorId);
}
