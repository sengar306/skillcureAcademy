-- Mentor study notes & custom aptitude papers/questions managed by Trainers/Admins

CREATE TABLE mentor_notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    module_name VARCHAR(100) NOT NULL,
    course_title VARCHAR(180) NULL,
    title VARCHAR(220) NOT NULL,
    mentor_name VARCHAR(150) NOT NULL,
    summary VARCHAR(1000) NULL,
    resource_url VARCHAR(500) NULL,
    duration_label VARCHAR(60) NULL,
    created_by_user_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mentor_notes_user FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_mentor_notes_module ON mentor_notes(module_name, created_at);

CREATE TABLE mentor_aptitude_papers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(220) NOT NULL,
    category VARCHAR(100) NOT NULL,
    difficulty VARCHAR(60) NOT NULL DEFAULT 'Interview Drill',
    duration_minutes INT NOT NULL DEFAULT 15,
    company_tag VARCHAR(180) NOT NULL DEFAULT 'SkillCure Screening Drill',
    created_by_user_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apt_papers_user FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE mentor_aptitude_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paper_id BIGINT NOT NULL,
    question_text VARCHAR(1000) NOT NULL,
    option_a VARCHAR(350) NOT NULL,
    option_b VARCHAR(350) NOT NULL,
    option_c VARCHAR(350) NOT NULL,
    option_d VARCHAR(350) NOT NULL,
    correct_index INT NOT NULL DEFAULT 0,
    explanation VARCHAR(1000) NULL,
    CONSTRAINT fk_apt_questions_paper FOREIGN KEY (paper_id) REFERENCES mentor_aptitude_papers(id) ON DELETE CASCADE
);
