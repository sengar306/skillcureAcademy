package com.skillcure.courses;

import com.skillcure.batches.PublicBatchService;
import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.placements.FaqRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PublicCourseService {

    private final CourseRepository courseRepository;
    private final CourseCategoryRepository categoryRepository;
    private final PublicBatchService publicBatchService;
    private final FaqRepository faqRepository;

    public PublicCourseService(
            CourseRepository courseRepository,
            CourseCategoryRepository categoryRepository,
            PublicBatchService publicBatchService,
            FaqRepository faqRepository
    ) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.publicBatchService = publicBatchService;
        this.faqRepository = faqRepository;
    }

    public List<CourseDtos.CategoryDto> getCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(CourseDtos.CategoryDto::from)
                .toList();
    }

    public List<CourseDtos.CourseSummaryDto> getPublishedCourses(
            String categorySlug,
            String mode,
            String level,
            String search,
            boolean popularOnly
    ) {
        return courseRepository.searchPublishedCourses(
                        blankToNull(categorySlug),
                        blankToNull(mode),
                        blankToNull(level),
                        blankToNull(search),
                        popularOnly
                ).stream()
                .map(CourseDtos.CourseSummaryDto::from)
                .toList();
    }

    public CourseDtos.CourseDetailDto getCourseDetail(String slug) {
        Course course = courseRepository.findPublishedBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + slug));
        var batches = publicBatchService.getBatchesForCourse(course.getId());
        var faqs = faqRepository.findByPublishedTrueAndCourseIdOrderByDisplayOrderAsc(course.getId());
        return CourseDtos.CourseDetailDto.from(course, batches, faqs);
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}

