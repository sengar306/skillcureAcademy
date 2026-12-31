package com.skillcure.mentor;

import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.security.CustomUserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MentorContentService {

    private final MentorNoteRepository noteRepository;
    private final MentorAptitudePaperRepository paperRepository;

    public MentorContentService(
            MentorNoteRepository noteRepository,
            MentorAptitudePaperRepository paperRepository
    ) {
        this.noteRepository = noteRepository;
        this.paperRepository = paperRepository;
    }

    @Transactional(readOnly = true)
    public List<MentorContentDtos.MentorNoteDto> listNotes() {
        return noteRepository.findAllByOrderByCreatedAtDesc().stream().map(MentorContentService::toNoteDto).toList();
    }

    @Transactional
    public MentorContentDtos.MentorNoteDto createNote(
            MentorContentDtos.CreateMentorNoteRequest req,
            CustomUserPrincipal principal
    ) {
        MentorNote note = new MentorNote();
        note.setModuleName(req.moduleName().trim());
        note.setCourseTitle(trimOrNull(req.courseTitle()));
        note.setTitle(req.title().trim());
        note.setMentorName(req.mentorName() != null && !req.mentorName().isBlank()
                ? req.mentorName().trim() : principal.getFullName());
        note.setSummary(trimOrNull(req.summary()));
        note.setResourceUrl(trimOrNull(req.resourceUrl()));
        note.setDurationLabel(req.durationLabel() != null && !req.durationLabel().isBlank()
                ? req.durationLabel().trim() : "PDF Study Pack");
        note.setCreatedByUserId(principal.getUserId());
        return toNoteDto(noteRepository.save(note));
    }

    @Transactional
    public void deleteNote(Long id) {
        if (!noteRepository.existsById(id)) {
            throw new ResourceNotFoundException("Mentor note not found.");
        }
        noteRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<MentorContentDtos.AptitudePaperDto> listPapers() {
        return paperRepository.findAllByOrderByCreatedAtDesc().stream().map(MentorContentService::toPaperDto).toList();
    }

    @Transactional
    public MentorContentDtos.AptitudePaperDto createPaper(
            MentorContentDtos.CreateAptitudePaperRequest req,
            CustomUserPrincipal principal
    ) {
        MentorAptitudePaper paper = new MentorAptitudePaper();
        paper.setTitle(req.title().trim());
        paper.setCategory(req.category().trim());
        paper.setDifficulty(req.difficulty() != null && !req.difficulty().isBlank()
                ? req.difficulty().trim() : "Interview Drill");
        paper.setDurationMinutes(req.durationMinutes() != null ? req.durationMinutes() : 15);
        paper.setCompanyTag(req.companyTag() != null && !req.companyTag().isBlank()
                ? req.companyTag().trim() : "SkillCure Mentor Paper");
        paper.setCreatedByUserId(principal.getUserId());

        if (req.questions() != null) {
            for (MentorContentDtos.CreateQuestionRequest qReq : req.questions()) {
                paper.getQuestions().add(buildQuestionEntity(paper, qReq));
            }
        }
        return toPaperDto(paperRepository.save(paper));
    }

    @Transactional
    public MentorContentDtos.AptitudePaperDto addQuestion(
            Long paperId,
            MentorContentDtos.CreateQuestionRequest req
    ) {
        MentorAptitudePaper paper = paperRepository.findById(paperId)
                .orElseThrow(() -> new ResourceNotFoundException("Aptitude paper not found."));
        paper.getQuestions().add(buildQuestionEntity(paper, req));
        return toPaperDto(paperRepository.save(paper));
    }

    @Transactional
    public void deletePaper(Long id) {
        if (!paperRepository.existsById(id)) {
            throw new ResourceNotFoundException("Aptitude paper not found.");
        }
        paperRepository.deleteById(id);
    }

    private static MentorAptitudeQuestion buildQuestionEntity(
            MentorAptitudePaper paper,
            MentorContentDtos.CreateQuestionRequest req
    ) {
        MentorAptitudeQuestion q = new MentorAptitudeQuestion();
        q.setPaper(paper);
        q.setQuestionText(req.question().trim());
        q.setOptionA(req.optionA().trim());
        q.setOptionB(req.optionB().trim());
        q.setOptionC(req.optionC().trim());
        q.setOptionD(req.optionD().trim());
        q.setCorrectIndex(req.correctIndex());
        q.setExplanation(trimOrNull(req.explanation()));
        return q;
    }

    private static String trimOrNull(String v) {
        return (v == null || v.isBlank()) ? null : v.trim();
    }

    private static MentorContentDtos.MentorNoteDto toNoteDto(MentorNote n) {
        return new MentorContentDtos.MentorNoteDto(
                n.getId(), n.getModuleName(), n.getCourseTitle(), n.getTitle(),
                n.getMentorName(), n.getSummary(), n.getResourceUrl(), n.getDurationLabel(), n.getCreatedAt()
        );
    }

    private static MentorContentDtos.AptitudePaperDto toPaperDto(MentorAptitudePaper p) {
        List<MentorContentDtos.AptitudeQuestionDto> qs = p.getQuestions().stream()
                .map(q -> new MentorContentDtos.AptitudeQuestionDto(
                        q.getId(),
                        q.getQuestionText(),
                        List.of(q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD()),
                        q.getCorrectIndex() != null ? q.getCorrectIndex() : 0,
                        q.getExplanation() != null ? q.getExplanation() : "Verified by SkillCure mentor."
                ))
                .toList();
        return new MentorContentDtos.AptitudePaperDto(
                p.getId(), p.getTitle(), p.getCategory(), p.getDifficulty(),
                p.getDurationMinutes(), p.getCompanyTag(), qs, p.getCreatedAt()
        );
    }
}
