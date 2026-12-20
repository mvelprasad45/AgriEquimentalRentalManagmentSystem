package com.agrirent.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "operators")
@Getter @Setter @NoArgsConstructor
public class Operator {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_equipment_id")
    private Equipment assignedEquipment;
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal hourlyRate = BigDecimal.ZERO;
    @Column(nullable = false)
    private boolean available = true;
}
