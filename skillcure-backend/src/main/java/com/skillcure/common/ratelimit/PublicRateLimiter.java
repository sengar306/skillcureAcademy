package com.skillcure.common.ratelimit;

import com.skillcure.common.exception.RateLimitExceededException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple sliding-window per-client rate limiter for public enquiry/contact POST endpoints.
 */
@Component
public class PublicRateLimiter {

    private final int maxRequestsPerMinute;
    private final Map<String, Deque<Instant>> requestWindows = new ConcurrentHashMap<>();

    public PublicRateLimiter(@Value("${app.rate-limit.public-post-per-minute:12}") int maxRequestsPerMinute) {
        this.maxRequestsPerMinute = maxRequestsPerMinute;
    }

    public void checkAllowed(String clientKey) {
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(60);
        Deque<Instant> timestamps = requestWindows.computeIfAbsent(clientKey, k -> new ArrayDeque<>());

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequestsPerMinute) {
                throw new RateLimitExceededException("Too many submissions. Please wait a minute and try again.");
            }
            timestamps.addLast(now);
        }
    }
}

