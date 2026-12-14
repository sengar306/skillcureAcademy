package com.skillcure.batches;

import com.skillcure.common.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/batches")
public class PublicBatchController {

    private final PublicBatchService publicBatchService;

    public PublicBatchController(PublicBatchService publicBatchService) {
        this.publicBatchService = publicBatchService;
    }

    @GetMapping("/upcoming")
    public ApiResponse<List<BatchDtos.PublicBatchDto>> upcomingBatches() {
        return ApiResponse.ok(publicBatchService.getUpcomingBatches());
    }
}

