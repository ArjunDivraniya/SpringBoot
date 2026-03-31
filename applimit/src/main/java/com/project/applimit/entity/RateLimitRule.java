package com.project.applimit.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "rate_limit_rules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RateLimitRule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String endpoint; // Can be specific or "*"

    private int limitCount;

    private int timeWindow; // in seconds
}
