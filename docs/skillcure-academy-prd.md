# SkillCure Academy -- Product Requirements & Technical Architecture

**Project:** SkillCure Academy  
**Product type:** EdTech / Training, Counselling, CRM and Placement Platform  
**Frontend:** Angular 19+  
**Backend:** Java 21 + Spring Boot  
**Database:** MySQL  
**Deployment:** Docker, Nginx, GitHub Actions and VPS/Cloud VM  
**Architecture:** Modular monolith (recommended for the initial release)

---

## 1. Project Overview

### 1.1 Objective

Build a professional website and management platform for SkillCure Academy. The public website will help prospective students discover courses, understand the academy's training offerings, submit enquiries and request counselling. The internal platform will help staff manage leads, courses, students, batches, trainers and placements.

AccioJob's Noida website can be used as a reference for general user experience and presentation patterns. SkillCure Academy should retain its own branding, original copy, images, course information and visual identity. Do not copy proprietary text, graphics or code.

### 1.2 Product goals

- Present the academy and its courses professionally.
- Generate and capture student enquiries.
- Convert enquiries into admissions through a counsellor workflow.
- Manage courses, curriculum, batches and trainers.
- Maintain student and admission records.
- Track placement opportunities and outcomes.
- Automate appropriate email and WhatsApp communications.
- Provide reporting for academy management.

### 1.3 Primary user groups

- Website visitor / prospective student
- Student
- Super Admin
- Admin / Operations
- Counsellor
- Trainer
- Placement Manager

---

## 2. Scope and Release Strategy

### Release 1 -- MVP

1. Responsive public website.
2. Home, About, Courses, Course Details, Placements and Contact pages.
3. Enquiry forms and lead capture.
4. Admin authentication and role-based access.
5. Admin dashboard.
6. Course and category management.
7. Lead management, assignment and follow-ups.
8. Basic WhatsApp/email notifications.
9. Docker-based deployment and CI/CD.

### Release 2 -- Academy Operations

1. Student profiles and admission management.
2. Batch and trainer management.
3. Attendance.
4. Payment records.
5. Student document management.
6. Advanced reports and exports.

### Release 3 -- Placement and Learning

1. Company and hiring partner management.
2. Job opportunities and hiring drives.
3. Student applications and interview rounds.
4. Placement outcome tracking.
5. LMS capabilities such as lessons, resources, assignments and progress tracking, if required.

---

## 3. Functional Requirements -- Public Website (Phase 1 Without Login)

### 3.1 Home page

1. Header and navigation.
2. Hero section with a clear value proposition and CTA.
3. Enquiry / counselling form.
4. Academy achievements and statistics (only verified figures).
5. Popular courses.
6. Why choose SkillCure Academy.
7. Training methodology.
8. Placement partners (only with permission).
9. Student testimonials (with consent).
10. Upcoming batches.
11. FAQs.
12. Contact details and location.
13. Footer with social links and policies.

### 3.2 Course listing (`/courses`)

- List active courses.
- Search by course name.
- Filter by category, mode or level where relevant.
- Display course title, short description, duration, mode and published fee.
- Link to course detail page.
- Enquire Now and Download Brochure actions.

### 3.3 Course details (`/courses/:slug`)

- Course title and overview.
- Learning outcomes.
- Curriculum modules and topics.
- Duration and delivery mode.
- Eligibility / prerequisites.
- Projects and practical work.
- Certification details, if applicable.
- Trainer profile, if approved for publication.
- Upcoming batches.
- FAQs.
- Enquiry form and brochure download.

### 3.4 About (`/about`)

- Academy introduction, mission and vision, training approach, trainers and team, facilities / infrastructure, why choose the academy.

### 3.5 Placement (`/placements`)

- Placement process, verified placement statistics, hiring partners with permission, student success stories with consent, job roles and hiring-drive information, placement enquiry CTA.

### 3.6 Contact (`/contact`)

- Contact form, phone and email, WhatsApp CTA, physical address and map, business hours, social media links.

### 3.7 SEO and accessibility

- Unique page title and meta description, canonical URLs, XML sitemap and robots.txt, Open Graph metadata, semantic HTML, keyboard navigation, accessible form labels, optimized assets.

