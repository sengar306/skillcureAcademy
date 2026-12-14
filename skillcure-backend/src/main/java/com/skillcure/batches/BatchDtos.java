package com.skillcure.batches;

import java.time.LocalDate;

public final class BatchDtos {

    private BatchDtos() {}

    public record PublicBatchDto(
            Long id,
            String batchCode,
            String batchName,
            Long courseId,
            String courseTitle,
            String courseSlug,
            LocalDate startDate,
            LocalDate endDate,
            String scheduleText,
            String timezone,
            String deliveryMode,
            String centreName,
            Integer capacity,
            Integer seatsRemaining,
            String status,
            String trainerName
    ) {
        public static PublicBatchDto from(Batch b) {
            return new PublicBatchDto(
                    b.getId(),
                    b.getBatchCode(),
                    b.getBatchName(),
                    b.getCourse().getId(),
                    b.getCourse().getTitle(),
                    b.getCourse().getSlug(),
                    b.getStartDate(),
                    b.getEndDate(),
                    b.getScheduleText(),
                    b.getTimezone(),
                    b.getDeliveryMode(),
                    b.getCentreName(),
                    b.getCapacity(),
                    b.getSeatsRemaining(),
                    b.getStatus(),
                    b.getTrainer() != null && Boolean.TRUE.equals(b.getTrainer().getIsPublic())
                            ? b.getTrainer().getFullName()
                            : null
            );
        }
    }
}

