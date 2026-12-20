package com.agrirent.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "fields")
@Getter @Setter @NoArgsConstructor
public class FarmField {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;
    @Column(nullable = false, length = 120)
    private String plotName;
    @Column(nullable = false)
    private double areaAcres;
    @Column(nullable = false, length = 100)
    private String cropType;
    @Column(length = 500)
    private String notes;
}
