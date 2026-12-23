package com.skillcure.auth;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Verifies Firebase Auth ID tokens locally using Google's official public X.509 certificates.
 */
@Service
public class FirebaseTokenVerifier {

    private static final String GOOGLE_CERTS_URL =
            "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
    private static final Pattern MAX_AGE_PATTERN = Pattern.compile("max-age=(\\d+)");

    private final FirebaseProperties properties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    private volatile Map<String, PublicKey> cachedKeys = Collections.emptyMap();
    private volatile Instant cacheExpiresAt = Instant.EPOCH;
    private volatile Instant lastRefreshAt = Instant.EPOCH;

    public FirebaseTokenVerifier(FirebaseProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    public VerifiedPhoneToken verifyPhoneToken(String idToken) {
        String projectId = properties.getProjectId();
        if (projectId.isEmpty()) {
            throw new IllegalStateException("Firebase project ID is not configured on the server.");
        }
        if (idToken == null || idToken.isBlank()) {
            throw new BadCredentialsException("Firebase ID token is required.");
        }

        Map<String, Object> header = decodeHeader(idToken);
        Object alg = header.get("alg");
        Object kidObj = header.get("kid");
        if (!"RS256".equals(alg) || !(kidObj instanceof String kid) || kid.isBlank()) {
            throw new BadCredentialsException("Invalid Firebase token header.");
        }

        PublicKey key = resolvePublicKey(kid);
        if (key == null) {
            throw new BadCredentialsException("Unable to match Firebase signing certificate.");
        }

        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer("https://securetoken.google.com/" + projectId)
                    .requireAudience(projectId)
                    .build()
                    .parseSignedClaims(idToken)
                    .getPayload();

            Instant now = Instant.now();
            if (claims.getSubject() == null || claims.getSubject().isBlank()) {
                throw new BadCredentialsException("Firebase token missing subject.");
            }
            if (claims.getIssuedAt() != null && claims.getIssuedAt().toInstant().isAfter(now.plusSeconds(60))) {
                throw new BadCredentialsException("Firebase token issued in the future.");
            }
            Number authTime = claims.get("auth_time", Number.class);
            if (authTime == null || Instant.ofEpochSecond(authTime.longValue()).isAfter(now.plusSeconds(60))) {
                throw new BadCredentialsException("Invalid Firebase auth_time claim.");
            }

            String phoneNumber = claims.get("phone_number", String.class);
            if (phoneNumber == null || phoneNumber.isBlank()) {
                throw new BadCredentialsException("Firebase token does not contain a verified mobile number.");
            }

            return new VerifiedPhoneToken(claims.getSubject(), PhoneNumberUtils.normalize(phoneNumber));
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BadCredentialsException("Firebase phone verification failed or expired. Please try again.");
        }
    }

    private Map<String, Object> decodeHeader(String jwt) {
        String[] parts = jwt.split("\\.");
        if (parts.length != 3) {
            throw new BadCredentialsException("Malformed Firebase ID token.");
        }
        try {
            byte[] decoded = Base64.getUrlDecoder().decode(parts[0]);
            return objectMapper.readValue(decoded, new TypeReference<>() {});
        } catch (Exception ex) {
            throw new BadCredentialsException("Invalid Firebase ID token encoding.");
        }
    }

    private PublicKey resolvePublicKey(String kid) {
        Instant now = Instant.now();
        if (now.isBefore(cacheExpiresAt)) {
            PublicKey cached = cachedKeys.get(kid);
            if (cached != null) {
                return cached;
            }
        }
        return refreshCertificates(kid).get(kid);
    }

    private synchronized Map<String, PublicKey> refreshCertificates(String expectedKid) {
        Instant now = Instant.now();
        if (now.isBefore(cacheExpiresAt) && cachedKeys.containsKey(expectedKid)) {
            return cachedKeys;
        }
        if (now.isBefore(lastRefreshAt.plusSeconds(10)) && !cachedKeys.isEmpty()) {
            return cachedKeys;
        }
        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(GOOGLE_CERTS_URL))
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() != 200) {
                throw new IllegalStateException("Google public certificate fetch returned HTTP " + response.statusCode());
            }

            Map<String, String> pemMap = objectMapper.readValue(response.body(), new TypeReference<>() {});
            CertificateFactory factory = CertificateFactory.getInstance("X.509");
            Map<String, PublicKey> keys = new HashMap<>();
            for (Map.Entry<String, String> entry : pemMap.entrySet()) {
                try (ByteArrayInputStream bais = new ByteArrayInputStream(entry.getValue().getBytes(StandardCharsets.UTF_8))) {
                    X509Certificate cert = (X509Certificate) factory.generateCertificate(bais);
                    keys.put(entry.getKey(), cert.getPublicKey());
                }
            }

            long maxAgeSeconds = parseMaxAgeSeconds(response.headers().firstValue("Cache-Control").orElse(""));
            Instant fetchedAt = Instant.now();
            this.cachedKeys = Collections.unmodifiableMap(keys);
            this.lastRefreshAt = fetchedAt;
            this.cacheExpiresAt = fetchedAt.plusSeconds(maxAgeSeconds);
            return this.cachedKeys;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to verify Firebase phone token right now.", ex);
        }
    }

    private static long parseMaxAgeSeconds(String cacheControl) {
        Matcher matcher = MAX_AGE_PATTERN.matcher(cacheControl);
        if (matcher.find()) {
            try {
                return Math.max(60L, Long.parseLong(matcher.group(1)));
            } catch (NumberFormatException ignored) {
                return 3600L;
            }
        }
        return 3600L;
    }

    public record VerifiedPhoneToken(String uid, String normalizedPhone) {}
}
