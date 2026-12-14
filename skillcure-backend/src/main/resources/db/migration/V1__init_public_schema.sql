-- SkillCure Academy Phase 1 Public Schema (MySQL 8)

CREATE TABLE course_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL,
    description VARCHAR(500),
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_course_categories_slug UNIQUE (slug)
);

CREATE TABLE trainers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    headline VARCHAR(200) NOT NULL,
    bio TEXT,
    experience_years INT NOT NULL DEFAULT 0,
    specialization VARCHAR(200),
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    trainer_id BIGINT NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    short_description VARCHAR(500) NOT NULL,
    overview TEXT NOT NULL,
    duration VARCHAR(100) NOT NULL,
    delivery_mode VARCHAR(50) NOT NULL,
    level VARCHAR(50) NOT NULL,
    published_fee DECIMAL(10, 2) NOT NULL,
    eligibility VARCHAR(400),
    certification_details VARCHAR(400),
    learning_outcomes TEXT,
    projects_summary TEXT,
    brochure_url VARCHAR(500),
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_courses_slug UNIQUE (slug),
    CONSTRAINT fk_courses_category FOREIGN KEY (category_id) REFERENCES course_categories(id),
    CONSTRAINT fk_courses_trainer FOREIGN KEY (trainer_id) REFERENCES trainers(id)
);

CREATE INDEX idx_courses_category ON courses(category_id);
CREATE INDEX idx_courses_published ON courses(is_published, is_popular);

CREATE TABLE course_modules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT NOT NULL,
    module_number INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    summary VARCHAR(500),
    duration_hours INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_course_modules_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE course_topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    module_id BIGINT NOT NULL,
    topic_order INT NOT NULL,
    title VARCHAR(250) NOT NULL,
    CONSTRAINT fk_course_topics_module FOREIGN KEY (module_id) REFERENCES course_modules(id) ON DELETE CASCADE
);

CREATE TABLE batches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT NOT NULL,
    trainer_id BIGINT NULL,
    batch_code VARCHAR(60) NOT NULL,
    batch_name VARCHAR(160) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    schedule_text VARCHAR(200) NOT NULL,
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
    delivery_mode VARCHAR(50) NOT NULL,
    centre_name VARCHAR(120) NOT NULL DEFAULT 'Noida Sector 62 / Live Online',
    capacity INT NOT NULL DEFAULT 30,
    seats_remaining INT NOT NULL DEFAULT 15,
    status VARCHAR(40) NOT NULL DEFAULT 'UPCOMING',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_batches_code UNIQUE (batch_code),
    CONSTRAINT fk_batches_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_batches_trainer FOREIGN KEY (trainer_id) REFERENCES trainers(id)
);

CREATE INDEX idx_batches_start_date ON batches(start_date, status);

CREATE TABLE lead_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(60) NOT NULL,
    name VARCHAR(120) NOT NULL,
    CONSTRAINT uk_lead_sources_code UNIQUE (code)
);

CREATE TABLE leads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(180) NULL,
    course_id BIGINT NULL,
    source_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'NEW',
    remarks TEXT,
    consent_status BOOLEAN NOT NULL DEFAULT TRUE,
    utm_source VARCHAR(120),
    utm_medium VARCHAR(120),
    utm_campaign VARCHAR(120),
    page_url VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_leads_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_leads_source FOREIGN KEY (source_id) REFERENCES lead_sources(id)
);

CREATE INDEX idx_leads_phone ON leads(phone);
CREATE INDEX idx_leads_status ON leads(status, created_at);

CREATE TABLE contact_enquiries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(180) NOT NULL,
    centre_preference VARCHAR(120),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    consent_status BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    industry VARCHAR(120),
    website_url VARCHAR(300),
    logo_text VARCHAR(40),
    is_approved_for_public BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE job_opportunities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    role_title VARCHAR(180) NOT NULL,
    location VARCHAR(120) NOT NULL,
    ctc_range VARCHAR(80),
    eligibility VARCHAR(300),
    drive_date DATE NULL,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id)
);

CREATE TABLE testimonials (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(150) NOT NULL,
    course_title VARCHAR(180) NOT NULL,
    placed_role VARCHAR(180),
    company_name VARCHAR(160),
    quote TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5,
    has_consent BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE faqs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'GENERAL',
    question VARCHAR(400) NOT NULL,
    answer TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_faqs_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
);

