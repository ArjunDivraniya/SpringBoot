package com.project.applimit.repository;

import com.project.applimit.entity.RateLimitRule;
import com.project.applimit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RateLimitRuleRepository extends JpaRepository<RateLimitRule, Long> {
    List<RateLimitRule> findByUser(User user);
    Optional<RateLimitRule> findByUserAndEndpoint(User user, String endpoint);
}
