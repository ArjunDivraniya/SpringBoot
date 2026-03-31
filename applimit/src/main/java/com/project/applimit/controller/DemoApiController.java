package com.project.applimit.controller;

import com.project.applimit.entity.User;
import com.project.applimit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class DemoApiController {
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow();
    }

    // Endpoint that is rate limited by the filter
    @GetMapping("/api/data")
    public ResponseEntity<Map<String, String>> getData() {
        return ResponseEntity.ok(Map.of("message", "Success! This is protected data.", "timestamp", String.valueOf(System.currentTimeMillis())));
    }

    @GetMapping("/user/api-key")
    public ResponseEntity<Map<String, String>> getApiKey() {
        User user = getCurrentUser();
        return ResponseEntity.ok(Map.of("apiKey", user.getApiKey()));
    }
}
