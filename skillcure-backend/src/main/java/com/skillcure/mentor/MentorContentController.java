package com.skillcure.mentor;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class MentorContentController {

    private final MentorContentService service;

    public MentorContentController(MentorContentService service) {
        this.service = service;
    }

    // Student & Public Read Endpoints
    @GetMapping("/public/mentor-notes")
    public ApiResponse<List<MentorContentDtos.MentorNoteDto>> listPublicNotes() {
        return ApiResponse.ok(service.listNotes());
    }

    @GetMapping("/public/aptitude-papers")
    public ApiResponse<List<MentorContentDtos.AptitudePaperDto>> listPublicPapers() {
        return ApiResponse.ok(service.listPapers());
    }

    // Staff / Mentor CRUD Endpoints
    @GetMapping("/admin/mentor-notes")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER', 'COUNSELLOR')")
    public ApiResponse<List<MentorContentDtos.MentorNoteDto>> listAdminNotes() {
        return ApiResponse.ok(service.listNotes());
    }

    @PostMapping("/admin/mentor-notes")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER')")
    public ApiResponse<MentorContentDtos.MentorNoteDto> createNote(
            @Valid @RequestBody MentorContentDtos.CreateMentorNoteRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Mentor study note published.", service.createNote(request, principal));
    }

    @DeleteMapping("/admin/mentor-notes/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER')")
    public ApiResponse<Void> deleteNote(@PathVariable Long id) {
        service.deleteNote(id);
        return ApiResponse.ok("Mentor note deleted.", null);
    }

    @GetMapping("/admin/aptitude-papers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER', 'COUNSELLOR')")
    public ApiResponse<List<MentorContentDtos.AptitudePaperDto>> listAdminPapers() {
        return ApiResponse.ok(service.listPapers());
    }

    @PostMapping("/admin/aptitude-papers")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER')")
    public ApiResponse<MentorContentDtos.AptitudePaperDto> createPaper(
            @Valid @RequestBody MentorContentDtos.CreateAptitudePaperRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Aptitude paper created.", service.createPaper(request, principal));
    }

    @PostMapping("/admin/aptitude-papers/{paperId}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER')")
    public ApiResponse<MentorContentDtos.AptitudePaperDto> addQuestion(
            @PathVariable Long paperId,
            @Valid @RequestBody MentorContentDtos.CreateQuestionRequest request
    ) {
        return ApiResponse.ok("Question added to paper.", service.addQuestion(paperId, request));
    }

    @DeleteMapping("/admin/aptitude-papers/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER')")
    public ApiResponse<Void> deletePaper(@PathVariable Long id) {
        service.deletePaper(id);
        return ApiResponse.ok("Aptitude paper deleted.", null);
    }
}
