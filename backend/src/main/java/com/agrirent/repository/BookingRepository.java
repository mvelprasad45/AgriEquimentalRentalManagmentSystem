package com.agrirent.repository;

import com.agrirent.entity.Booking;
import com.agrirent.entity.DomainEnums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByFarmerId(Long farmerId, Pageable pageable);
    Page<Booking> findByFarmerIdAndStatus(Long farmerId, BookingStatus status, Pageable pageable);
    Page<Booking> findByStatus(BookingStatus status, Pageable pageable);
    List<Booking> findByOperatorIdAndStatusIn(Long operatorId, List<BookingStatus> statuses);
    List<Booking> findByBookingDateAndStatusIn(LocalDate date, List<BookingStatus> statuses);
    List<Booking> findByBookingDate(LocalDate date);
    long countByBookingDate(LocalDate date);
    long countByStatusIn(List<BookingStatus> statuses);

    @Query("""
        select count(b) > 0 from Booking b
        where b.bookingDate = :date and b.timeSlot = :slot
          and b.status not in :closedStatuses
          and (:ignoreId is null or b.id <> :ignoreId)
          and (b.equipment.id = :equipmentId or b.operator.id = :operatorId)
        """)
    boolean existsAllocationConflict(@Param("date") LocalDate date, @Param("slot") String slot,
                                     @Param("equipmentId") Long equipmentId, @Param("operatorId") Long operatorId,
                                     @Param("closedStatuses") List<BookingStatus> closedStatuses,
                                     @Param("ignoreId") Long ignoreId);
}
