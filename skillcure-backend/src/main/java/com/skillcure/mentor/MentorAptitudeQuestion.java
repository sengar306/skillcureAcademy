package com.skillcure.mentor;

import jakarta.persistence.*;

@Entity
@Table(name = "mentor_aptitude_questions")
public class MentorAptitudeQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "paper_id", nullable = false)
    private MentorAptitudePaper paper;

    @Column(name = "question_text", nullable = false, length = 1000)
    private String questionText;

    @Column(name = "option_a", nullable = false, length = 350)
    private String optionA;

    @Column(name = "option_b", nullable = false, length = 350)
    private String optionB;

    @Column(name = "option_c", nullable = false, length = 350)
    private String optionC;

    @Column(name = "option_d", nullable = false, length = 350)
    private String optionD;

    @Column(name = "correct_index", nullable = false)
    private Integer correctIndex = 0;

    @Column(length = 1000)
    private String explanation;

    public Long getId() { return id; }
    public MentorAptitudePaper getPaper() { return paper; }
    public void setPaper(MentorAptitudePaper paper) { this.paper = paper; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public String getOptionA() { return optionA; }
    public void setOptionA(String optionA) { this.optionA = optionA; }
    public String getOptionB() { return optionB; }
    public void setOptionB(String optionB) { this.optionB = optionB; }
    public String getOptionC() { return optionC; }
    public void setOptionC(String optionC) { this.optionC = optionC; }
    public String getOptionD() { return optionD; }
    public void setOptionD(String optionD) { this.optionD = optionD; }
    public Integer getCorrectIndex() { return correctIndex; }
    public void setCorrectIndex(Integer correctIndex) { this.correctIndex = correctIndex; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}
