package com.skillcure.leads;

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
@RequestMapping("/api/v1/public/enquiries")
public class PublicEnquiryController {

    private final PublicEnquiryService publicEnquiryService;
    private final PublicRateLimiter rateLimiter;

    public PublicEnquiryController(PublicEnquiryService publicEnquiryService, PublicRateLimiter rateLimiter) {
        this.publicEnquiryService = publicEnquiryService;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EnquiryDtos.EnquiryResponse>> submitEnquiry(
            @Valid @RequestBody EnquiryDtos.CreateEnquiryRequest request,
            HttpServletRequest httpRequest
    ) {
        rateLimiter.checkAllowed(extractClientIp(httpRequest));
        EnquiryDtos.EnquiryResponse response = publicEnquiryService.submitEnquiry(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response.message(), response));
    }

    private static String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}

