package com.skillcure.courses;

import com.skillcure.common.response.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
public class PublicCourseController {

    private final PublicCourseService publicCourseService;

    public PublicCourseController(PublicCourseService publicCourseService) {
        this.publicCourseService = publicCourseService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<CourseDtos.CategoryDto>> listCategories() {
        return ApiResponse.ok(publicCourseService.getCategories());
    }

    @GetMapping("/courses")
    public ApiResponse<List<CourseDtos.CourseSummaryDto>> listCourses(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "false") boolean popularOnly
    ) {
        return ApiResponse.ok(publicCourseService.getPublishedCourses(category, mode, level, search, popularOnly));
    }

    @GetMapping("/courses/{slug}")
    public ApiResponse<CourseDtos.CourseDetailDto> courseDetail(@PathVariable String slug) {
        return ApiResponse.ok(publicCourseService.getCourseDetail(slug));
    }
}

