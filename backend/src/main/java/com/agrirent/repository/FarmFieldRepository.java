package com.agrirent.repository;

import com.agrirent.entity.FarmField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface FarmFieldRepository extends JpaRepository<FarmField, Long> {
    List<FarmField> findByFarmerId(Long farmerId);
    Page<FarmField> findByFarmerId(Long farmerId, Pageable pageable);
    Optional<FarmField> findByIdAndFarmerId(Long id, Long farmerId);
}
