package com.skillcure.enquiries;

import com.skillcure.common.ratelimit.PublicRateLimiter;
import com.skillcure.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/contact")
public class PublicContactController {

    private final PublicContactService publicContactService;
    private final PublicRateLimiter rateLimiter;

    public PublicContactController(PublicContactService publicContactService, PublicRateLimiter rateLimiter) {
        this.publicContactService = publicContactService;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactDtos.ContactResponse>> submitContact(
            @Valid @RequestBody ContactDtos.ContactRequest request,
            HttpServletRequest httpRequest
    ) {
        String forwarded = httpRequest.getHeader("X-Forwarded-For");
        String clientIp = (forwarded != null && !forwarded.isBlank())
                ? forwarded.split(",")[0].trim()
                : httpRequest.getRemoteAddr();
        rateLimiter.checkAllowed(clientIp);

        var response = publicContactService.saveContact(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response.message(), response));
    }
}

