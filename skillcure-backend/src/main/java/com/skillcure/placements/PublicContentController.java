package com.skillcure.placements;

import com.skillcure.common.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
public class PublicContentController {

    private final PublicPlacementService publicPlacementService;

    public PublicContentController(PublicPlacementService publicPlacementService) {
        this.publicPlacementService = publicPlacementService;
    }

    @GetMapping("/placements")
    public ApiResponse<PlacementDtos.PlacementHighlightsDto> placements() {
        return ApiResponse.ok(publicPlacementService.getPlacementHighlights());
    }

    @GetMapping("/faqs")
    public ApiResponse<List<PlacementDtos.FaqDto>> faqs() {
        return ApiResponse.ok(publicPlacementService.getGeneralFaqs());
    }
}

