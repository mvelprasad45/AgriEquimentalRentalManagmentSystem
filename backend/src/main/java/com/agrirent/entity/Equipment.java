package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.EquipmentStatus;
import com.agrirent.entity.DomainEnums.EquipmentType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor
public class Equipment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 140)
    private String name;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24)
    private EquipmentType type;
    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal ratePerHour = BigDecimal.ZERO;
    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal ratePerAcre = BigDecimal.ZERO;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24)
    private EquipmentStatus status = EquipmentStatus.AVAILABLE;
    @Column(nullable = false)
    private double currentEngineHours;
    @Column(nullable = false)
    private double serviceIntervalHours;
    @Column(nullable = false)
    private double lastServiceHours;
    private LocalDate nextAvailableDate;
    @Column(precision = 12, scale = 2)
    private BigDecimal securityDeposit;
    @Column(nullable = false)
    private boolean dieselBilledToFarmer;
}
