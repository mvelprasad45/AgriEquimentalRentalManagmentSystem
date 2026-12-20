package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.BookingStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(indexes = {
        @Index(name = "idx_booking_date_status", columnList = "booking_date,status"),
        @Index(name = "idx_booking_equipment_slot", columnList = "equipment_id,booking_date,time_slot")
})
@Getter @Setter @NoArgsConstructor
public class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "field_id", nullable = false)
    private FarmField field;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operator_id")
    private Operator operator;
    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;
    @Column(name = "time_slot", nullable = false, length = 50)
    private String timeSlot;
    @Column(nullable = false)
    private double declaredAcres;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24)
    private BookingStatus status = BookingStatus.PENDING;
    @Column(length = 500)
    private String notes;
    @Column(length = 8)
    private String confirmationCode;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
