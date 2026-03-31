package com.project.applimit.service;

import com.project.applimit.entity.RateLimitRule;
import com.project.applimit.entity.User;
import com.project.applimit.repository.RateLimitRuleRepository;
import com.project.applimit.repository.RequestLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RateLimiterService {
    private final RateLimitRuleRepository rateLimitRuleRepository;
    private final RequestLogRepository requestLogRepository;

    public boolean isAllowed(User user, String endpoint) {
        // Find rule for user and endpoint (fallback to *)
        Optional<RateLimitRule> ruleOpt = rateLimitRuleRepository.findByUserAndEndpoint(user, endpoint);
        if (ruleOpt.isEmpty()) {
            ruleOpt = rateLimitRuleRepository.findByUserAndEndpoint(user, "*");
        }

        if (ruleOpt.isEmpty()) {
            // Default: 100 requests per 60 seconds if no rule exists
            return checkLimit(user, 100, 60);
        }

        RateLimitRule rule = ruleOpt.get();
        return checkLimit(user, rule.getLimitCount(), rule.getTimeWindow());
    }

    private boolean checkLimit(User user, int limit, int windowSeconds) {
        LocalDateTime since = LocalDateTime.now().minusSeconds(windowSeconds);
        long count = requestLogRepository.countByUserAndTimestampAfter(user, since);
        return count < limit;
    }

    public List<RateLimitRule> getRulesForUser(User user) {
        return rateLimitRuleRepository.findByUser(user);
    }

    public RateLimitRule saveRule(RateLimitRule rule) {
        return rateLimitRuleRepository.save(rule);
    }

    public void deleteRule(Long id) {
        rateLimitRuleRepository.deleteById(id);
    }
}
