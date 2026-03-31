package com.project.applimit.controller;

import com.project.applimit.entity.RateLimitRule;
import com.project.applimit.entity.User;
import com.project.applimit.repository.UserRepository;
import com.project.applimit.service.RateLimiterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/rate-limit")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class RateLimitController {
    private final RateLimiterService rateLimiterService;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow();
    }

    @GetMapping
    public ResponseEntity<List<RateLimitRule>> getRules() {
        return ResponseEntity.ok(rateLimiterService.getRulesForUser(getCurrentUser()));
    }

    @PostMapping
    public ResponseEntity<RateLimitRule> createRule(@RequestBody RateLimitRule rule) {
        rule.setUser(getCurrentUser());
        return ResponseEntity.ok(rateLimiterService.saveRule(rule));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRule(@PathVariable Long id) {
        rateLimiterService.deleteRule(id);
        return ResponseEntity.ok().build();
    }
}
