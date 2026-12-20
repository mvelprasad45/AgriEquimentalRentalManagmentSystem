package com.agrirent.repository;

import com.agrirent.entity.ToolRental;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ToolRentalRepository extends JpaRepository<ToolRental, Long> {
    Page<ToolRental> findByFarmerId(Long farmerId, Pageable pageable);
    Page<ToolRental> findAllByOrderByRentedDateDesc(Pageable pageable);
}
