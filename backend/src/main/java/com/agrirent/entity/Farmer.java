package com.agrirent.entity;

import com.agrirent.entity.DomainEnums.Language;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter @Setter @NoArgsConstructor
public class Farmer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;
    @Column(nullable = false, length = 100)
    private String village;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 2)
    private Language preferredLanguage = Language.EN;
}
