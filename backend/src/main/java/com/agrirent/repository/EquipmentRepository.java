package com.agrirent.repository;

import com.agrirent.entity.DomainEnums.EquipmentStatus;
import com.agrirent.entity.DomainEnums.EquipmentType;
import com.agrirent.entity.Equipment;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    Page<Equipment> findByType(EquipmentType type, Pageable pageable);
    Page<Equipment> findByStatus(EquipmentStatus status, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Equipment e where e.id = :id")
    Optional<Equipment> findByIdForUpdate(@Param("id") Long id);
}
