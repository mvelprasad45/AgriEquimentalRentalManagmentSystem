package com.agrirent.repository;

import com.agrirent.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByStartDateTimeBetween(LocalDateTime from, LocalDateTime to);
    boolean existsByBookingId(Long bookingId);
    java.util.Optional<Schedule> findByBookingId(Long bookingId);
    void deleteByBookingId(Long bookingId);
}
