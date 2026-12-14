package com.skillcure.batches;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PublicBatchService {

    private final BatchRepository batchRepository;

    public PublicBatchService(BatchRepository batchRepository) {
        this.batchRepository = batchRepository;
    }

    public List<BatchDtos.PublicBatchDto> getUpcomingBatches() {
        return batchRepository.findUpcomingPublicBatches().stream()
                .map(BatchDtos.PublicBatchDto::from)
                .toList();
    }

    public List<BatchDtos.PublicBatchDto> getBatchesForCourse(Long courseId) {
        return batchRepository.findPublicBatchesByCourseId(courseId).stream()
                .map(BatchDtos.PublicBatchDto::from)
                .toList();
    }
}

