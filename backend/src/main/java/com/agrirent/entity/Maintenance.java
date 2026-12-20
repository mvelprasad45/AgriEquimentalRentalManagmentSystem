package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.MaintenanceStatus;
import com.agrirent.entity.DomainEnums.MaintenanceType;
import com.agrirent.entity.DomainEnums.Urgency;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Getter @Setter @NoArgsConstructor
public class Maintenance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private MaintenanceType type;
    @Column(nullable = false, length = 1000)
    private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private Urgency urgency;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private MaintenanceStatus status = MaintenanceStatus.REPORTED;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by")
    private AppUser reportedBy;
    @Column(nullable = false)
    private Instant reportedAt = Instant.now();
    private Instant resolvedAt;
    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal cost = BigDecimal.ZERO;
}
