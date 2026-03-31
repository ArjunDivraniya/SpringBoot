package com.project.applimit.service;

import com.project.applimit.entity.RequestLog;
import com.project.applimit.entity.User;
import com.project.applimit.repository.RequestLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LogService {
    private final RequestLogRepository requestLogRepository;

    public void logRequest(User user, String endpoint, String method, int status) {
        RequestLog log = RequestLog.builder()
                .user(user)
                .endpoint(endpoint)
                .method(method)
                .status(status)
                .build();
        requestLogRepository.save(log);
    }

    public List<RequestLog> getLogsForUser(User user) {
        return requestLogRepository.findByUserOrderByTimestampDesc(user);
    }

    public Map<String, Object> getAnalyticsSummary(User user) {
        List<RequestLog> logs = requestLogRepository.findByUserOrderByTimestampDesc(user);
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRequests", logs.size());
        summary.put("successfulRequests", logs.stream().filter(l -> l.getStatus() < 400).count());
        summary.put("failedRequests", logs.stream().filter(l -> l.getStatus() >= 400).count());
        
        // Windowed stats (last 24 hours)
        LocalDateTime twentyFourHoursAgo = LocalDateTime.now().minusHours(24);
        long recentCount = requestLogRepository.countByUserAndTimestampAfter(user, twentyFourHoursAgo);
        summary.put("requestsLast24h", recentCount);
        
        return summary;
    }

    public List<Map<String, Object>> getHourlyStats(User user) {
        LocalDateTime twentyFourHoursAgo = LocalDateTime.now().minusHours(24);
        List<RequestLog> logs = requestLogRepository.findByUserOrderByTimestampDesc(user);
        
        // Group logs by hour for the last 24 hours
        Map<Integer, Long> hourlyCounts = new HashMap<>();
        for (int i = 0; i < 24; i++) {
            hourlyCounts.put(LocalDateTime.now().minusHours(i).getHour(), 0L);
        }

        logs.stream()
            .filter(l -> l.getTimestamp().isAfter(twentyFourHoursAgo))
            .forEach(l -> {
                int hour = l.getTimestamp().getHour();
                hourlyCounts.put(hour, hourlyCounts.getOrDefault(hour, 0L) + 1);
            });

        // Convert to sorted list of maps for frontend [{hour: 12, count: 5}, ...]
        return hourlyCounts.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(e -> {
                Map<String, Object> map = new HashMap<>();
                map.put("hour", e.getKey());
                map.put("count", e.getValue());
                return map;
            })
            .collect(java.util.stream.Collectors.toList());
    }
}
