package com.project.applimit.repository;

import com.project.applimit.entity.RequestLog;
import com.project.applimit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface RequestLogRepository extends JpaRepository<RequestLog, Long> {
    
    @Query("SELECT COUNT(rl) FROM RequestLog rl WHERE rl.user = :user AND rl.endpoint = :endpoint AND rl.timestamp >= :since AND rl.status != 429")
    long countByUserAndEndpointAndTimestampAfter(@Param("user") User user, @Param("endpoint") String endpoint, @Param("since") LocalDateTime since);

    @Query("SELECT COUNT(rl) FROM RequestLog rl WHERE rl.user = :user AND rl.timestamp >= :since")
    long countByUserAndTimestampAfter(@Param("user") User user, @Param("since") LocalDateTime since);

    List<RequestLog> findByUserOrderByTimestampDesc(User user);
}
