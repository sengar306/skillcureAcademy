package com.skillcure.meta;

import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

/**
 * Validates Meta Graph Webhook X-Hub-Signature-256 HMAC-SHA256 headers using timing-safe comparison.
 */
@Component
public class MetaSignatureVerifier {

    private static final String HMAC_SHA256 = "HmacSHA256";

    private final MetaProperties properties;

    public MetaSignatureVerifier(MetaProperties properties) {
        this.properties = properties;
    }

    public boolean isValidSignature(byte[] rawPayload, String signatureHeader) {
        String appSecret = properties.getAppSecret();
        if (appSecret.isEmpty() || rawPayload == null || signatureHeader == null || !signatureHeader.startsWith("sha256=")) {
            return false;
        }
        String providedHex = signatureHeader.substring("sha256=".length()).trim().toLowerCase();
        String expectedHex = computeHmacSha256Hex(rawPayload, appSecret);
        return MessageDigest.isEqual(
                expectedHex.getBytes(StandardCharsets.UTF_8),
                providedHex.getBytes(StandardCharsets.UTF_8)
        );
    }

    public static String computeHmacSha256Hex(byte[] payload, String secret) {
        try {
            Mac mac = Mac.getInstance(HMAC_SHA256);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_SHA256));
            byte[] digest = mac.doFinal(payload);
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute HMAC-SHA256 signature.", ex);
        }
    }
}
