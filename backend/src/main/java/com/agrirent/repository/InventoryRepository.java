package com.agrirent.repository;

import com.agrirent.entity.InventoryItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface InventoryRepository extends JpaRepository<InventoryItem, Long> {
    @Query("select i from InventoryItem i where i.quantity <= i.minQuantity")
    List<InventoryItem> findLowStock();
    Page<InventoryItem> findAllByOrderByPartNameAsc(Pageable pageable);
}
