-- SkillCure Academy Phase 2 Auth, RBAC, Student Onboarding & Portals Schema (MySQL 8)

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_type VARCHAR(20) NOT NULL,
    role VARCHAR(40) NOT NULL,
    full_name VARCHAR(150) NULL,
    email VARCHAR(180) NULL,
    phone VARCHAR(30) NULL,
    password_hash VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_phone UNIQUE (phone)
);

CREATE INDEX idx_users_role_active ON users(role, is_active);

CREATE TABLE otp_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(30) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    purpose VARCHAR(30) NOT NULL DEFAULT 'LOGIN',
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_otp_phone_created ON otp_verifications(phone, created_at);

CREATE TABLE student_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL,
    city VARCHAR(120) NOT NULL,
    whatsapp_consent BOOLEAN NOT NULL DEFAULT TRUE,
    college_name VARCHAR(200) NULL,
    degree VARCHAR(120) NULL,
    graduation_year INT NULL,
    current_status VARCHAR(50) NOT NULL,
    experience_years INT NOT NULL DEFAULT 0,
    current_company VARCHAR(160) NULL,
    interested_course_id BIGINT NULL,
    career_track VARCHAR(160) NULL,
    resume_url VARCHAR(500) NULL,
    resume_file_name VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_student_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_student_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_profiles_course FOREIGN KEY (interested_course_id) REFERENCES courses(id) ON DELETE SET NULL
);

CREATE TABLE student_enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_user_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    batch_id BIGINT NULL,
    enrollment_status VARCHAR(40) NOT NULL DEFAULT 'ACTIVE',
    progress_percent INT NOT NULL DEFAULT 0,
    attendance_percent INT NOT NULL DEFAULT 0,
    enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_enrollment_student_course UNIQUE (student_user_id, course_id),
    CONSTRAINT fk_enrollments_student FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_enrollments_batch FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL
);

CREATE INDEX idx_enrollments_student ON student_enrollments(student_user_id, enrollment_status);

CREATE TABLE student_job_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_user_id BIGINT NOT NULL,
    job_opportunity_id BIGINT NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'APPLIED',
    notes VARCHAR(500) NULL,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_job_app_student_job UNIQUE (student_user_id, job_opportunity_id),
    CONSTRAINT fk_job_apps_student FOREIGN KEY (student_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_job_apps_job FOREIGN KEY (job_opportunity_id) REFERENCES job_opportunities(id) ON DELETE CASCADE
);

ALTER TABLE leads ADD COLUMN assigned_to_user_id BIGINT NULL;
ALTER TABLE leads ADD CONSTRAINT fk_leads_assigned_user FOREIGN KEY (assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL;

