package com.agrirent.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "inventory")
@Getter @Setter @NoArgsConstructor
public class InventoryItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 140)
    private String partName;
    @Column(nullable = false)
    private int quantity;
    @Column(nullable = false)
    private int minQuantity;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;
}
