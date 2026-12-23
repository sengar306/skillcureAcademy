package com.skillcure.meta;

import com.skillcure.common.response.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/webhooks/meta")
public class MetaWebhookController {

    private final MetaWebhookService webhookService;

    public MetaWebhookController(MetaWebhookService webhookService) {
        this.webhookService = webhookService;
    }

    @GetMapping(produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> verifyWebhook(
            @RequestParam(name = "hub.mode", required = false) String mode,
            @RequestParam(name = "hub.verify_token", required = false) String verifyToken,
            @RequestParam(name = "hub.challenge", required = false) String challenge
    ) {
        String verifiedChallenge = webhookService.verifyWebhookSubscription(mode, verifyToken, challenge);
        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_PLAIN)
                .body(verifiedChallenge);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<MetaDtos.WebhookProcessSummary>> receiveWebhook(
            @RequestHeader(name = "X-Hub-Signature-256", required = false) String signature,
            @RequestBody byte[] rawPayload
    ) {
        MetaDtos.WebhookProcessSummary summary = webhookService.handleWebhookEvent(rawPayload, signature);
        return ResponseEntity.ok(ApiResponse.ok("Meta webhook processed.", summary));
    }

    @PostMapping(value = "/push", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<MetaDtos.PushMetaLeadResponse>> pushMetaLead(
            @RequestHeader(name = "X-API-Key", required = false) String apiKey,
            @RequestHeader(name = "Authorization", required = false) String authorization,
            @Valid @RequestBody MetaDtos.PushMetaLeadRequest request
    ) {
        MetaDtos.PushMetaLeadResponse result = webhookService.pushMetaLead(request, apiKey, authorization);
        HttpStatus status = result.duplicate() ? HttpStatus.OK : HttpStatus.CREATED;
        String message = result.duplicate() ? "Duplicate lead ignored." : "Lead pushed to CRM successfully.";
        return ResponseEntity.status(status).body(ApiResponse.ok(message, result));
    }
}
