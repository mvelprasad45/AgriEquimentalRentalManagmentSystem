package com.agrirent.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Getter @Setter @NoArgsConstructor
public class WorkRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;
    @Column(nullable = false)
    private double startEngineHour;
    @Column(nullable = false)
    private double endEngineHour;
    @Column(nullable = false)
    private double hoursWorked;
    @Column(nullable = false)
    private double actualAcres;
    @Column(length = 500)
    private String photoPath;
    @Column(nullable = false)
    private boolean farmerConfirmed;
    @Column(length = 16)
    private String confirmationCode;
    @Column(nullable = false)
    private Instant submittedAt = Instant.now();
}
