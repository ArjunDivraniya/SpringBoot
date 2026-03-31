package com.project.applimit.filter;

import com.project.applimit.entity.User;
import com.project.applimit.repository.UserRepository;
import com.project.applimit.service.LogService;
import com.project.applimit.service.RateLimiterService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RateLimiterFilter extends OncePerRequestFilter {
    private final UserRepository userRepository;
    private final RateLimiterService rateLimiterService;
    private final LogService logService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        String path = request.getServletPath();
        
        // Only apply rate limiting to /api/** paths (exclude /auth/**)
        if (!path.startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String apiKey = request.getHeader("X-API-KEY");
        if (apiKey == null || apiKey.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Missing API Key (X-API-KEY header)");
            return;
        }

        Optional<User> userOpt = userRepository.findByApiKey(apiKey);
        if (userOpt.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Invalid API Key");
            return;
        }

        User user = userOpt.get();
        String method = request.getMethod();
        
        if (rateLimiterService.isAllowed(user, path)) {
            // Log successful request (status will be updated by response)
            // Since we can't easily capture final status after filterChain.doFilter in standard way 
            // without wrapping response, we'll log it as 200 for now.
            logService.logRequest(user, path, method, 200);
            filterChain.doFilter(request, response);
        } else {
            // Log blocked request
            logService.logRequest(user, path, method, 429);
            response.setStatus(429); // Too Many Requests
            response.getWriter().write("Rate limit exceeded");
        }
    }
}
