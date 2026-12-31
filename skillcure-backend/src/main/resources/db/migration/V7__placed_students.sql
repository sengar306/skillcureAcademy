-- Placed Students showcase managed by Admin / Placement Manager with photo, company logo & publish flag

CREATE TABLE placed_students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(150) NOT NULL,
    student_photo_url VARCHAR(500) NULL,
    company_name VARCHAR(160) NOT NULL,
    company_logo_url VARCHAR(500) NULL,
    position_title VARCHAR(180) NOT NULL,
    course_title VARCHAR(180) NULL,
    package_offered VARCHAR(80) NULL,
    quote VARCHAR(1000) NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_placed_students_pub ON placed_students(is_published, display_order);

INSERT INTO placed_students (student_name, student_photo_url, company_name, company_logo_url, position_title, course_title, package_offered, quote, is_published, display_order) VALUES
('Ananya Gupta', NULL, 'Deloitte', 'https://logo.clearbit.com/deloitte.com', 'Business Data Analyst', 'Data Analytics (with Gen AI)', '₹ 6.8 LPA', 'Hands-on SQL, Power BI dashboards, and weekly mock panels helped me crack my analytics offer.', TRUE, 1),
('Rohit Sharma', NULL, 'TCS', 'https://logo.clearbit.com/tcs.com', 'Junior Data Scientist', 'Advance Data Science', '₹ 7.4 LPA', 'Building 15+ capstones in Noida Sector 2 gave me real portfolio confidence.', TRUE, 2),
('Meenakshi Verma', NULL, 'HCLTech', 'https://logo.clearbit.com/hcltech.com', 'SAP S/4HANA FICO Associate', 'SAP ERP FICO & MM', '₹ 6.2 LPA', 'Practical S/4HANA configuration labs prepared me directly for client scenario rounds.', TRUE, 3),
('Karan Malhotra', NULL, 'Paytm', 'https://logo.clearbit.com/paytm.com', 'Performance Marketing Executive', 'AI + Digital Marketing', '₹ 5.6 LPA', 'Live Meta Ads & GA4 campaign audits made interview discussions effortless.', TRUE, 4);
