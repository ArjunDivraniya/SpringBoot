package com.project.applimit.controller;

import com.project.applimit.entity.RequestLog;
import com.project.applimit.entity.User;
import com.project.applimit.repository.UserRepository;
import com.project.applimit.service.LogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AnalyticsController {
    private final LogService logService;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow();
    }

    @GetMapping("/logs")
    public ResponseEntity<List<RequestLog>> getLogs() {
        return ResponseEntity.ok(logService.getLogsForUser(getCurrentUser()));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {
        return ResponseEntity.ok(logService.getAnalyticsSummary(getCurrentUser()));
    }

    @GetMapping("/graph")
    public ResponseEntity<List<Map<String, Object>>> getGraph() {
        return ResponseEntity.ok(logService.getHourlyStats(getCurrentUser()));
    }
}
