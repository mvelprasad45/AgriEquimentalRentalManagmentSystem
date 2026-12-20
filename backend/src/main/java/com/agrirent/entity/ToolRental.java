package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.RentalStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor
public class ToolRental {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;
    @Column(nullable = false)
    private LocalDate rentedDate;
    @Column(nullable = false)
    private LocalDate dueDate;
    private LocalDate returnedDate;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal depositAmount;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lateFee = BigDecimal.ZERO;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal damageCharge = BigDecimal.ZERO;
    @Column(precision = 12, scale = 2)
    private BigDecimal refundAmount;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private RentalStatus status = RentalStatus.RENTED;
}
