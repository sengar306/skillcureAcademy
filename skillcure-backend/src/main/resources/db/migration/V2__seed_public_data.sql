-- Seed data for SkillCure Academy Phase 1 Public Website (aligned with skillcureacademy.com)

INSERT INTO lead_sources (id, code, name) VALUES
(1, 'WEBSITE_GENERAL', 'Website General Enquiry'),
(2, 'COURSE_DETAIL', 'Course Detail Enquiry'),
(3, 'WHATSAPP', 'WhatsApp'),
(4, 'CONTACT_PAGE', 'Contact Page');

INSERT INTO course_categories (id, name, slug, description, display_order, is_active) VALUES
(1, 'Data & AI', 'data-ai', 'Data Analytics with Gen AI, Advance Data Science, Business Analytics, Financial Analytics, and Machine Learning.', 1, TRUE),
(2, 'Digital & Creative', 'digital-creative', 'AI + Digital Marketing, Graphic Designing, and Video Editing with hands-on tool mastery.', 2, TRUE),
(3, 'SAP & Accounting', 'sap-accounting', 'SAP S/4HANA FICO, SAP S/4HANA MM, and Tally + GST with live accounting projects.', 3, TRUE),
(4, 'Cloud Engineering', 'cloud-engineering', 'AWS Cloud infrastructure, deployment, and practical cloud engineering.', 4, TRUE),
(5, 'Career & Communication', 'career-communication', 'English Spoken and Personality Development for interview and workplace confidence.', 5, TRUE);

INSERT INTO trainers (id, full_name, headline, bio, experience_years, specialization, is_public) VALUES
(1, 'Richa Singh', 'Founder & Career Strategy Lead', 'Leads SkillCure Academy''s job-oriented training mission in Noida, guiding graduates and working professionals from foundational skills to placement readiness.', 10, 'Career Mentoring, Curriculum Quality & Placement Readiness', TRUE),
(2, 'Akhilendra Chouhan', 'Lead Industry Mentor (7-14 Yrs Exp. Faculty)', 'Industry practitioner mentoring learners on live datasets, real business case studies, capstone presentations, and mock technical interviews.', 12, 'Data Analytics, Data Science, SQL, Power BI & Python', TRUE),
(3, 'SkillCure ERP & Finance Faculty', 'SAP S/4HANA FICO, MM & Tally + GST Mentors', 'Practising ERP functional consultants and accounting specialists delivering S/4HANA FICO, MM, and GST compliance workflows.', 11, 'SAP S/4HANA FICO, SAP MM, Tally Prime & GST', TRUE),
(4, 'SkillCure Digital & Design Mentors', 'AI Digital Marketing, Graphic Design & Video Specialists', 'Growth marketers and creative leads training students across 400+ marketing tools, Google/Meta Ads, Photoshop, Illustrator, InDesign, and Premiere.', 9, 'SEO, PPC, Meta Ads, AI Tools, Adobe Creative Suite', TRUE);

INSERT INTO courses (
    id, category_id, trainer_id, title, slug, short_description, overview,
    duration, delivery_mode, level, published_fee, eligibility, certification_details,
    learning_outcomes, projects_summary, brochure_url, is_popular, is_published, display_order
) VALUES
(1, 1, 2, 'Data Analytics (with Gen AI)', 'data-analytics',
 '80 Classes | 160 Hours | 15+ Industrial Projects. Master Excel, SQL, Power BI, Python, and 100+ AI tools with paid internship & 100% job assistance.',
 'Diploma in Data Analytics with Gen AI at SkillCure Academy Noida (Sector 2, below Sector 15 Metro Station) and Live Online. Includes 80 hrs practical sessions, paid internship pathway, 1-year backup access, and 100% interview & placement assistance.',
 '4 Months (16 Weeks)', 'Online & Offline (Noida)', 'Beginner to Job-Ready', 0.00,
 'College students, fresh graduates, and working professionals.',
 'SkillCure Academy Verified Data Analytics Certificate + 1-Year Post-Course Support.',
 'Master Excel, Power Query, Power Pivot and dynamic dashboards|Write SQL Server/MySQL queries, E-R models and analytical joins|Build interactive Power BI dashboards with DAX|Apply Python & 100+ Gen AI tools across 15+ industrial projects',
 '15+ Real-World Datasets & Industrial Capstone Presentations + Paid Internship Pathway.',
 '/assets/brochures/skillcure-data-analytics.txt', TRUE, TRUE, 1),

(2, 1, 2, 'Advance Data Science', 'data-science',
 '120 Classes | 240 Hours | 30+ Modules covering Statistics, Python, SQL, Machine Learning, Deep Learning, and Gen AI with real-world case studies.',
 'In-depth Data Science, Machine Learning, and AI program with access to 400+ tools, 100+ AI tools, mock interviews, and 1-year backup access.',
 '6 Months', 'Online & Offline (Noida)', 'Intermediate to Job-Ready', 0.00,
 'Graduates and working professionals aiming for Data Science & AI roles.',
 'SkillCure Academy Advance Data Science Certificate.',
 'Apply Statistics, Python & SQL on real datasets|Build supervised & unsupervised Machine Learning models|Explore Deep Learning & Generative AI workflows|Present capstone projects in mock interview panels',
 'Real-World Data Science & Generative AI Case Studies.',
 '/assets/brochures/skillcure-data-science.txt', TRUE, TRUE, 2),

(3, 1, 2, 'Business Analytics', 'business-analytics',
 '3 Months of Live Practical Training covering Basic to Advanced Excel (with VBA/Macros), Power BI with DAX, and SQL Server E-R Modeling.',
 'Focused Diploma in Business Analytics covering Excel automation, Power BI Desktop/Service/Report Server, and SQL Server database querying.',
 '3 Months', 'Online & Offline (Noida)', 'Beginner to Intermediate', 0.00,
 'Graduates, BBA/B.Com/MBA students, and working professionals.',
 'SkillCure Academy Business Analytics Diploma Certificate.',
 'Master Basic to Advanced Excel and VBA/Macros intro|Design Power BI dashboards and DAX measures|Model E-R schemas and write DDL/DML SQL queries|Present insights clearly in mock interviews',
 'Live Business Analytics Dashboard & SQL Case Studies.',
 '/assets/brochures/skillcure-business-analytics.txt', TRUE, TRUE, 3),

(4, 1, 2, 'Financial Analytics', 'financial-analytics',
 'Analyze financial statements, build automated Excel & Power BI KPI models, and forecast business performance using real corporate datasets.',
 'Practical financial modeling and BI visualization program for finance and analytics aspirants.',
 '3 Months', 'Online & Offline (Noida)', 'Beginner to Intermediate', 0.00,
 'Commerce/Finance graduates and analysts.',
 'SkillCure Academy Financial Analytics Certificate.',
 'Automate financial KPI tracking in Excel|Build executive Power BI finance dashboards|Analyze profitability, variance and cashflow trends|Prepare for analyst interviews',
 'Corporate Financial Reporting & Forecasting Capstone.',
 '/assets/brochures/skillcure-financial-analytics.txt', FALSE, TRUE, 4),

(5, 1, 2, 'Machine Learning', 'machine-learning',
 'Applied Machine Learning track covering Python, feature engineering, supervised & unsupervised models, evaluation metrics, and AI workflows.',
 'Hands-on Machine Learning program focused on practical model training, evaluation, and real business deployment workflows.',
 '4 Months', 'Online & Offline (Noida)', 'Intermediate', 0.00,
 'Learners with basic Python or analytical familiarity.',
 'SkillCure Academy Machine Learning Certificate.',
 'Engineer features from real-world datasets|Train regression, classification & clustering models|Evaluate model performance rigorously|Present ML solutions in mock interviews',
 'End-to-End Predictive Modeling Case Studies.',
 '/assets/brochures/skillcure-machine-learning.txt', FALSE, TRUE, 5),

(6, 2, 4, 'AI + Digital Marketing', 'digital-marketing',
 '80 Classes | 90 Hours | 400+ Tools. Master SEO, Google Ads (PPC), Meta Ads, Social Media, Email Marketing, Affiliate Marketing, ORM, and AI tools.',
 'Diploma in AI + Digital Marketing at SkillCure Academy Noida with 3-4 months of live practical training and exposure to 400+ marketing tools.',
 '4 Months', 'Online & Offline (Noida)', 'Beginner to Job-Ready', 0.00,
 'Students, freshers, entrepreneurs, and marketing aspirants.',
 'SkillCure Academy AI + Digital Marketing Diploma Certificate.',
 'Execute On-Page, Off-Page & Technical SEO|Launch Google Ads (PPC) & Meta Ads lead-gen campaigns|Manage Social Media (SMO), Email & Affiliate Marketing|Optimize campaigns with AI tools & ORM strategies',
 'Live Paid Campaign Optimization & Multi-Channel Growth Playbook.',
 '/assets/brochures/skillcure-digital-marketing.txt', TRUE, TRUE, 6),

(7, 2, 4, 'Graphic Designing', 'graphic-designing',
 '3 Months Live Practical Training with 50+ design tools: Design Principles, Adobe Photoshop, Adobe Illustrator, Adobe InDesign, and portfolio design.',
 'Diploma in Graphic Design covering visual communication, brand identity, print & digital publishing.',
 '3 Months', 'Online & Offline (Noida)', 'Beginner', 0.00,
 'Creative learners and aspiring visual designers.',
 'SkillCure Academy Graphic Design Diploma Certificate.',
 'Apply color theory, typography and layout grids|Retouch photos and design social creatives in Photoshop|Build vector logos, icons & infographics in Illustrator|Create brochures, magazines & print layouts in InDesign',
 'Commercial Brand Identity & Print/Digital Portfolio.',
 '/assets/brochures/skillcure-graphic-designing.txt', FALSE, TRUE, 7),

(8, 2, 4, 'Video Editing', 'video-editing',
 'Hands-on training in commercial video editing, motion graphics, color grading, and social media storytelling for brands and creators.',
 'Practical studio-style video editing course for digital marketing, YouTube, and agency production roles.',
 '3 Months', 'Online & Offline (Noida)', 'Beginner', 0.00,
 'Creators, editors, and digital media aspirants.',
 'SkillCure Academy Video Editing Certificate.',
 'Edit crisp long-form and short-form video reels|Apply motion graphics, titles and transitions|Balance audio and color grading|Deliver client-ready commercial edits',
 'Showreel Portfolio of Brand Reels & Commercial Edits.',
 '/assets/brochures/skillcure-video-editing.txt', FALSE, TRUE, 8),

(9, 3, 3, 'SAP''s S/4HANA FICO (ERP FICO)', 'sap-fico',
 'Diploma in SAP ERP FICO: Enterprise Structure, General Ledger, Accounts Payable, Accounts Receivable, Asset Accounting, Controlling & Financial Reporting.',
 'Practical SAP ERP FICO training with real-time projects covering FI basics, AP, AR, AA, CO, and P&L / Balance Sheet reporting.',
 '3.5 Months', 'Online & Offline (Noida)', 'Intermediate', 0.00,
 'B.Com, M.Com, MBA Finance, CA/CMA aspirants, and accountants.',
 'SkillCure Academy SAP ERP FICO Diploma Certificate.',
 'Navigate SAP GUI and configure Enterprise Structure|Manage G/L, Accounts Payable & Accounts Receivable|Handle Asset Accounting & depreciation runs|Configure Controlling Cost Centers & Financial Reporting',
 'Real-Time Multi-Entity SAP FICO Configuration Project.',
 '/assets/brochures/skillcure-sap-fico.txt', TRUE, TRUE, 9),

(10, 3, 3, 'SAP''s S/4HANA MM (ERP MM)', 'sap-mm',
 '3 to 4 Months ERP S/4HANA MM program covering MM/FI/SD/WM structure, Material & Vendor Master, Procurement Cycle, Inventory & Invoice Verification.',
 'Scenario-driven SAP S/4HANA Materials Management training with real-time procurement and inventory projects.',
 '3-4 Months', 'Online & Offline (Noida)', 'Intermediate', 0.00,
 'Graduates in Commerce, Engineering, Supply Chain, or Operations.',
 'SkillCure Academy SAP S/4HANA MM Certificate.',
 'Configure MM, FI, SD & WM Enterprise Structures|Manage Material Master, Vendor Master & Batch Records|Run PR, RFQ, Quotation & Purchase Order cycles|Execute Valuation, Inventory Management & Invoice Verification',
 'End-to-End S/4HANA Procure-to-Pay & Inventory Project.',
 '/assets/brochures/skillcure-sap-mm.txt', FALSE, TRUE, 10),

(11, 3, 3, 'Tally + GST', 'tally-gst',
 '70+ modules covering Accounting Basics, Taxation, GST, Payroll, Tally ERP, MIS Reporting, Advanced Excel & AI tools, plus paid internship support.',
 'Practical Tally + GST program bridging classroom accounting with real corporate finance & taxation workflows.',
 '2-3 Months', 'Online & Offline (Noida)', 'Beginner', 0.00,
 '12th Commerce, B.Com graduates, and accounting aspirants.',
 'SkillCure Academy Tally + GST Certificate + Paid Internship Pathway.',
 'Master Accounting Basics & Financial Reporting|Maintain Tally ERP vouchers, ledgers & payroll|File GST returns and manage taxation compliance|Use MIS Reporting, Advanced Excel & AI accounting tools',
 'Real-World Accounting & GST Compliance Project.',
 '/assets/brochures/skillcure-tally-gst.txt', TRUE, TRUE, 11),

(12, 4, 2, 'AWS Cloud Course', 'aws',
 'Practical AWS training covering core cloud architecture, EC2, VPC, S3, IAM, RDS, and deployment best practices.',
 'Hands-on AWS cloud program preparing learners for cloud operations and associate engineering interviews.',
 '3.5 Months', 'Online & Offline (Noida)', 'Beginner to Intermediate', 0.00,
 'IT/CS students and graduates.',
 'SkillCure Academy AWS Cloud Certificate.',
 'Configure secure IAM & VPC networking|Launch and scale compute workloads on EC2|Manage S3 storage and RDS databases|Deploy resilient cloud applications',
 'Multi-Tier AWS Cloud Deployment Capstone.',
 '/assets/brochures/skillcure-aws.txt', FALSE, TRUE, 12),

(13, 5, 1, 'English Spoken & Personality Development', 'english-spoken-personality-development',
 'Build spoken English fluency, presentation confidence, body language, and HR/mock interview readiness for corporate placements.',
 'Interactive fluency, project presentation, and interview communication training tailored for Noida & NCR job seekers.',
 '6-8 Weeks', 'Online & Offline (Noida)', 'All Levels', 0.00,
 'Students, fresh graduates, and job seekers.',
 'SkillCure Academy Communication & Personality Certificate.',
 'Speak confidently in interviews and workplace meetings|Deliver structured project presentations|Refine body language, grammar and professional etiquette|Practice HR & behavioral mock interviews',
 'Weekly Mock Interviews & Presentation Reviews.',
 '/assets/brochures/skillcure-english-spoken-personality-development.txt', FALSE, TRUE, 13);

INSERT INTO course_modules (id, course_id, module_number, title, summary, duration_hours) VALUES
(1, 1, 1, 'Excel & Advanced Excel for Data Analytics (4 Weeks)', 'Fundamentals, dynamic lookups, Power Query, Power Pivot, and dashboard projects.', 40),
(2, 1, 2, 'SQL & Relational Databases (4 Weeks)', 'E-R modeling, normalization, DDL/DML, joins, CTEs, and analytical queries.', 40),
(3, 1, 3, 'Power BI & DAX Storytelling (4 Weeks)', 'Power BI Desktop, DAX measures, Power BI Service, and KPI scorecards.', 40),
(4, 1, 4, 'Python, Gen AI Tools & Mock Interview Readiness (4 Weeks)', 'Python data analysis, 100+ Gen AI tools, 15+ projects, and mock interviews.', 40),
(5, 3, 1, 'Basic to Advanced Excel + VBA Intro', 'Arithmetic, logical & lookup functions, pivot tables, and VBA/macro basics.', 40),
(6, 3, 2, 'Data Visualization & Insights Using Power BI', 'Power BI Desktop, DAX, Power BI Service, and Report Server.', 40),
(7, 3, 3, 'SQL Server & Database Concepts', 'E-R Modeling, Normalization, SQL Server, DDL and DML statements.', 40),
(8, 6, 1, 'SEO & Online Reputation Management (ORM)', 'On-page/off-page SEO, ORM branding, and AI content workflows.', 24),
(9, 6, 2, 'PPC, Google Ads, Meta Ads & Email/Affiliate Marketing', 'Paid acquisition, CPL reduction, SMO, email automation, and 400+ tools.', 66),
(10, 9, 1, 'SAP ERP Overview & Financial Accounting (FI)', 'SAP GUI, enterprise structure, G/L master data, AP, AR & Asset Accounting.', 76),
(11, 9, 2, 'Controlling (CO) & Financial Reporting', 'Cost Centers, Internal Orders, Balance Sheet & P&L reports.', 34),
(12, 10, 1, 'SAP S/4HANA Enterprise Structure & Master Data', 'MM/FI/SD/WM structures, Material & Vendor Master, Batch Management.', 40),
(13, 10, 2, 'Procurement, Inventory & Invoice Verification', 'PR, RFQ, Purchase Orders, Valuation, Inventory & Invoice Verification.', 80);

INSERT INTO course_topics (module_id, topic_order, title) VALUES
(1, 1, 'Week 1: Excel interface, shortcuts, fill series & cell referencing'),
(1, 2, 'Week 2: SUMIFS, COUNTIFS, IF/AND/OR/IFERROR, VLOOKUP & HLOOKUP'),
(1, 3, 'Week 3: INDEX + MATCH, INDIRECT, OFFSET, Validation & Dynamic Arrays'),
(1, 4, 'Week 4: Pivot Tables, Power Query, Power Pivot, Solver & Dashboard Project'),
(2, 1, 'E-R Modeling, Normalization, DDL & DML Statements'),
(2, 2, 'Joins, Subqueries, CTEs & Window Functions'),
(3, 1, 'Power BI Desktop, Data Transformation & Connectivity Modes'),
(3, 2, 'DAX Measures, Power BI Service & Report Server'),
(4, 1, 'Python Pandas, NumPy & Visualization'),
(4, 2, '100+ AI Tools, 15+ Capstone Projects & Mock Interviews'),
(5, 1, 'VLOOKUP, HLOOKUP, INDEX+MATCH, Pivot Tables & VBA Intro'),
(6, 1, 'Power BI Desktop, DAX & Power BI Service'),
(7, 1, 'E-R Modeling, Normalization, SQL Server DDL & DML'),
(8, 1, 'SEO Fundamentals, ORM & Brand Positioning'),
(9, 1, 'Google Ads (PPC), Meta Ads, Email, Affiliate & Social Media Marketing'),
(10, 1, 'Company Code, G/L, AP, AR & Asset Accounting'),
(11, 1, 'Cost Centers, Internal Orders, Balance Sheet & P&L'),
(12, 1, 'MM/FI/SD/WM Structure, Material Master & Vendor Master'),
(13, 1, 'PR, RFQ, Quotations, Inventory Management & Invoice Verification');

INSERT INTO batches (course_id, trainer_id, batch_code, batch_name, start_date, end_date, schedule_text, timezone, delivery_mode, centre_name, capacity, seats_remaining, status, is_public) VALUES
(1, 2, 'DA-DEC-2026', 'Data Analytics Course (80 Classes | 160 Hours)', '2026-12-07', '2027-04-07', '80 Classes | 160 Hours | 4 Months', 'Asia/Kolkata', 'Online & Offline', 'Sector 2, Noida (Below Sec 15 Metro)', 30, 25, 'UPCOMING', TRUE),
(2, 2, 'DS-DEC-2026', 'Data Science Course (120 Classes | 240 Hours)', '2026-12-09', '2027-06-09', '120 Classes | 240 Hours | 6 Months', 'Asia/Kolkata', 'Online & Offline', 'Sector 2, Noida (Below Sec 15 Metro)', 25, 15, 'UPCOMING', TRUE),
(6, 4, 'DM-DEC-2026', 'Digital Marketing Course (80 Classes | 90 Hours)', '2026-12-16', '2027-04-16', '80 Classes | 90 Hours | 4 Months', 'Asia/Kolkata', 'Online & Offline', 'Sector 2, Noida / Live Online', 25, 10, 'UPCOMING', TRUE);

INSERT INTO companies (id, name, industry, website_url, logo_text, is_approved_for_public, display_order) VALUES
(1, '500+ Hiring Partners', 'IT, Analytics & Consulting', 'https://skillcureacademy.com/', '500+ PARTNERS', TRUE, 1),
(2, 'Data & BI Recruiters', 'Analytics & FinTech', 'https://skillcureacademy.com/', 'DATA & BI', TRUE, 2),
(3, 'Digital Growth Agencies', 'Performance & SEO', 'https://skillcureacademy.com/', 'DIGITAL GROWTH', TRUE, 3),
(4, 'SAP & ERP Practices', 'Enterprise Finance & SCM', 'https://skillcureacademy.com/', 'SAP ERP', TRUE, 4),
(5, 'Cloud & Tech Teams', 'AWS & Engineering', 'https://skillcureacademy.com/', 'CLOUD TECH', TRUE, 5),
(6, 'Accounting & Tax Firms', 'Tally, GST & MIS', 'https://skillcureacademy.com/', 'FINANCE & GST', TRUE, 6);

INSERT INTO job_opportunities (id, company_id, role_title, location, ctc_range, eligibility, drive_date, is_public) VALUES
(1, 2, 'Data Analyst / MIS Executive', 'Noida / Delhi NCR', '4.5 - 6.5 LPA Avg (Up to 12 LPA)', 'Excel, SQL, Power BI & Python projects + mock interview clearance', TIMESTAMPADD(DAY, 8, CURRENT_DATE), TRUE),
(2, 2, 'Data Scientist / ML Associate', 'Noida / Gurugram / Hybrid', '6.0 - 12.0 LPA', 'Advance Data Science 240-hr capstone & presentation review', TIMESTAMPADD(DAY, 12, CURRENT_DATE), TRUE),
(3, 3, 'Digital Marketing & PPC Specialist', 'Noida / Delhi NCR', '3.6 - 6.0 LPA', 'SEO, Google Ads, Meta Ads & AI marketing campaign portfolio', TIMESTAMPADD(DAY, 14, CURRENT_DATE), TRUE),
(4, 4, 'SAP S/4HANA FICO / MM & Tally Executive', 'Noida / NCR', '4.0 - 7.5 LPA', 'SAP FI/CO or MM / Tally + GST practical case completion', TIMESTAMPADD(DAY, 21, CURRENT_DATE), TRUE);

INSERT INTO testimonials (id, student_name, course_title, placed_role, company_name, quote, rating, has_consent, display_order) VALUES
(1, 'Shine Verma', 'Data Analytics Course', 'Verified Google Review (4.8★ Academy)', 'SkillCure Alumni', 'Along with Excel, SQL, Power BI and Python, I also got the opportunity to work on projects and attend mock interviews. The interview practice was useful because it gave me an idea of what to expect and where I needed to improve.', 5, TRUE, 1),
(2, 'Manish Dalal', 'Data Analytics Course', 'Verified Google Review', 'SkillCure Alumni', 'What stood out for me was the practical approach to learning Excel, SQL, Power BI and Python. Working on projects and real-world examples made the concepts much easier to understand than learning only through theory. The mock interviews and presentation activities were an added advantage.', 5, TRUE, 2),
(3, 'Riya Verma', 'Job-Oriented IT Training', 'Verified Google Review', 'SkillCure Alumni', 'My experience at SkillCure Academy has been really positive. The teachers are supportive and explain concepts patiently. I especially liked the presentations and mock interviews because they helped me become more comfortable talking about what I have learned.', 5, TRUE, 3),
(4, 'PB TRENDINGS', 'Digital Marketing Course', 'Verified Google Review', 'SkillCure Alumni', 'My experience with the Digital Marketing course has been good. The trainers are friendly and explain concepts in an easy way. We get practical exposure to different digital marketing tools and activities, which makes the classes more interesting.', 5, TRUE, 4),
(5, 'Priyanka Choudhary', 'Career & Mock Interview Track', 'Verified Google Review', 'SkillCure Alumni', 'One thing I truly appreciated about SkillCure Academy was the strong focus on presentations and mock interviews. The regular practice helped me become more comfortable presenting my projects and answering technical questions.', 5, TRUE, 5);

INSERT INTO faqs (id, course_id, category, question, answer, display_order, is_published) VALUES
(1, NULL, 'GENERAL', 'What is SkillCure Academy?', 'SkillCure Academy is a Govt. of India registered IT training institute in Noida (Sector 2, below Sector 15 Metro Station). It teaches job-relevant courses such as Data Science, Data Analytics, AI with Digital Marketing, SAP ERP FICO & MM, Tally + GST, and Graphic Design, and supports students through to hiring drives.', 1, TRUE),
(2, NULL, 'PLACEMENTS', 'Does SkillCure Academy provide placement assistance and mock interviews?', 'Yes. Every enrolled student receives 100% job assistance including resume building, project presentation sessions, regular mock interviews, 1 year of post-course support, and access to 45-60+ hiring drives every month.', 2, TRUE),
(3, NULL, 'LEARNING_MODE', 'What if I miss a class or have a busy schedule?', 'SkillCure Academy provides live and recorded sessions in both online and offline modes, along with 1-year course access and unlimited backup classes so students and working professionals never fall behind.', 3, TRUE),
(4, NULL, 'LOCATION', 'Where is SkillCure Academy located in Noida?', 'Our campus is located at A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, Uttar Pradesh 201301. You can also call or WhatsApp +91 85953 85355 for free career consultancy.', 4, TRUE);
