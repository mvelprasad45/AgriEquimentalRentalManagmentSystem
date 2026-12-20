package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.BookingStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Getter @Setter @NoArgsConstructor
public class BookingStatusHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24)
    private BookingStatus status;
    @Column(length = 300)
    private String note;
    @Column(nullable = false, updatable = false)
    private Instant changedAt = Instant.now();
}
