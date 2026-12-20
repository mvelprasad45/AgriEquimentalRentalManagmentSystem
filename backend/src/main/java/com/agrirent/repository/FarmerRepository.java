package com.agrirent.repository;

import com.agrirent.entity.Farmer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface FarmerRepository extends JpaRepository<Farmer, Long> {
    Optional<Farmer> findByUserId(Long userId);

    @Query("""
        select f from Farmer f join f.user u
        where :term is null or lower(u.name) like lower(concat('%', :term, '%'))
           or lower(u.phone) like lower(concat('%', :term, '%'))
           or lower(f.village) like lower(concat('%', :term, '%'))
        """)
    Page<Farmer> search(@Param("term") String term, Pageable pageable);
}
