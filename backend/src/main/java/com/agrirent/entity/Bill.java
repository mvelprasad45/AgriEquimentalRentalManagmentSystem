package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.BillStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Getter @Setter @NoArgsConstructor
public class Bill {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "work_record_id", nullable = false, unique = true)
    private WorkRecord workRecord;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal rentalAmount;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal dieselAmount;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private BillStatus status = BillStatus.UNPAID;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
