package com.agrirent.repository;

import com.agrirent.entity.DomainEnums.MaintenanceStatus;
import com.agrirent.entity.Maintenance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MaintenanceRepository extends JpaRepository<Maintenance, Long> {
    Page<Maintenance> findByType(com.agrirent.entity.DomainEnums.MaintenanceType type, Pageable pageable);
    Page<Maintenance> findByStatus(MaintenanceStatus status, Pageable pageable);
}
