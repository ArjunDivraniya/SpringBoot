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
}
