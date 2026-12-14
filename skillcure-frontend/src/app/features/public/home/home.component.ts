import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { EnquiryFormComponent } from '../../../shared/components/enquiry-form/enquiry-form.component';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import {
  CourseCategory,
  CourseSummary,
  FaqItem,
  PlacementHighlights,
  PublicBatch
} from '../../../shared/models/public.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    EnquiryFormComponent,
    CourseCardComponent,
    ScrollRevealDirective,
    CountUpDirective
  ],
  template: `
    <!-- 1. HERO SECTION -->
    <section class="hero-section sc-grid-bg">
      <div class="hero-orb hero-orb--blue" aria-hidden="true"></div>
      <div class="hero-orb hero-orb--purple" aria-hidden="true"></div>

      <div class="sc-container hero-grid">
        <div class="hero-copy hero-enter">
          <div class="trust-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            Govt. of India Registered · <strong>4.8 ★</strong> (164 Google Reviews)
          </div>

          <h1>
            Launch Your Career with
            <span class="sc-gradient-text">Placement-Focused Courses</span> &amp;
            <span class="sc-gradient-text">Free Hiring Drives</span>
          </h1>

          <p class="hero-lead">
            Gain job-ready skills in Data Analytics (Gen AI), Advance Data Science, AI + Digital Marketing, SAP S/4HANA, and Tally + GST at SkillCure Academy Noida &amp; Live Online.
          </p>

          <div class="hero-actions">
            <a routerLink="/courses" class="sc-btn sc-btn--primary">
              Explore Courses <span>→</span>
            </a>
            <button type="button" class="sc-btn sc-btn--outline" (click)="modal.open('', 'Get Free Career Consultancy')">
              Get Free Consultancy
            </button>
          </div>

          <div class="hero-trust-row">
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>15+ Real Projects</strong><small>Hands-on capstones</small></div>
            </div>
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>100% Job Assistance</strong><small>45–60+ monthly drives</small></div>
            </div>
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>1-Year Backup Access</strong><small>Live &amp; recorded classes</small></div>
            </div>
          </div>
        </div>

        <!-- Right Visual Column: Stacked Gradient Spotlight Cards + Quick Callback -->
        <div class="hero-right hero-enter-delayed">
          <div class="spotlight-stack">
            <a routerLink="/courses" class="spot-card spot-card--blue">
              <div class="spot-head">
                <span class="spot-label">Courses</span>
                <span class="spot-arrow">↗</span>
              </div>
              <p>Job-ready Data, AI, SAP, Digital Marketing &amp; Tally programs.</p>
              <div class="spot-tags">
                <span>Data Analytics</span><span>Data Science</span><span>SAP FICO</span><span>AI Marketing</span>
              </div>
            </a>

            <a routerLink="/placements" fragment="hiring-drives" class="spot-card spot-card--purple">
              <div class="spot-head">
                <span class="spot-label">Hiring Drives</span>
                <span class="spot-arrow">↗</span>
              </div>
              <p>Mock interviews, presentations &amp; curated openings with 500+ hiring partners.</p>
              <div class="spot-tags">
                <span>1,200+ Placed</span><span>6.5 LPA Avg</span><span>12 LPA Highest</span>
              </div>
            </a>
          </div>

          <div class="hero-form-card sc-card" id="counselling-form">
            <div class="form-card-head">
              <h2>Book Free Career Consultancy</h2>
              <p>Get syllabus, batch timings &amp; fee/EMI details from our Noida team.</p>
            </div>
            <app-enquiry-form formId="hero" sourceCode="WEBSITE_GENERAL" submitLabel="Request Free Callback →" />
          </div>
        </div>
      </div>
    </section>

    <!-- 2. IMPACT CREATED (Notched Dark Navy Banner + Animated Counters) -->
    <section class="impact-section">
      <div class="sc-container" appScrollReveal>
        <div class="center-head">
          <span class="sc-eyebrow-line">IMPACT CREATED</span>
        </div>

        <div class="impact-board">
          <div class="impact-tile">
            <strong [appCountUp]="1200" suffix="+">1,200+</strong>
            <span>STUDENTS PLACED</span>
          </div>
          <div class="impact-tile">
            <strong [appCountUp]="6.5" [decimals]="1" prefix="₹ " suffix=" LPA">₹ 6.5 LPA</strong>
            <span>AVERAGE PACKAGE</span>
          </div>
          <div class="impact-tile">
            <strong [appCountUp]="12" prefix="₹ " suffix=" LPA">₹ 12 LPA</strong>
            <span>HIGHEST PACKAGE</span>
          </div>
          <div class="impact-tile">
            <strong [appCountUp]="500" suffix="+">500+</strong>
            <span>PARTNER COMPANIES</span>
          </div>
        </div>

        <p class="impact-footnote">
          SkillCure Academy Noida · Rated <strong>4.8 ★</strong> across 164 verified Google reviews ·
          <a routerLink="/placements">View Placement Highlights</a>
        </p>
      </div>
    </section>

    <!-- 3. COURSES SHOWCASE (Inspired by Reference Cards) -->
    <section class="sc-section sc-grid-bg" id="courses-showcase">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">COURSES</span>
          <h2 class="sc-section-title">
            <span class="sc-gradient-text">Online, Offline</span>, and Career-Focused Courses with Placement Support
          </h2>
          <p class="sc-section-subtitle centered-sub">
            Gain practical industry skills with 400+ tools, live mentor guidance, and access to 45–60+ monthly hiring drives.
          </p>
        </div>

        <!-- Mode Switcher Bar -->
        <div class="mode-switcher-wrap" appScrollReveal [revealDelay]="80">
          <div class="mode-switcher" role="tablist" aria-label="Course view mode">
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'popular'"
              (click)="setCourseViewMode('popular')"
            >
              Popular Programs
            </button>
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'all'"
              (click)="setCourseViewMode('all')"
            >
              All 13 Courses
            </button>
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'noida'"
              (click)="setCourseViewMode('noida')"
            >
              Offline &amp; Hybrid (Noida)
            </button>
          </div>
        </div>

        <!-- Category Pills -->
        <div class="category-pills" appScrollReveal [revealDelay]="120">
          <button
            type="button"
            class="pill"
            [class.active]="selectedCategory() === ''"
            (click)="selectedCategory.set('')"
          >
            All Domains
          </button>
          @for (cat of categories(); track cat.slug) {
            <button
              type="button"
              class="pill"
              [class.active]="selectedCategory() === cat.slug"
              (click)="selectedCategory.set(cat.slug)"
            >
              {{ cat.name }}
            </button>
          }
        </div>

        <!-- White Showcase Container -->
        <div class="courses-frame sc-card" appScrollReveal [revealDelay]="150">
          <div class="courses-grid">
            @for (course of visibleCourses(); track course.slug) {
              <app-course-card [course]="course" />
            }
          </div>

          <div class="frame-footer">
            <a routerLink="/courses" class="sc-btn sc-btn--outline">
              Search &amp; Compare All 13 Programs →
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. FLAGSHIP SPOTLIGHT BANNER (Inspired by Screenshots 1 & 2) -->
    <section class="sc-section spotlight-section">
      <div class="sc-container" appScrollReveal>
        <div class="fellowship-banner">
          <div class="fellowship-copy">
            <span class="new-badge"><span>FLAGSHIP</span> AT SKILLCURE NOIDA</span>
            <h2>Data Analytics with Gen AI &amp; Paid Internship.</h2>
            <p>
              Master Excel, SQL, Power BI, Python &amp; 100+ AI tools through 15+ real business datasets, live presentations, and mock interviews.
            </p>
            <a routerLink="/courses/data-analytics" class="banner-cta">
              Explore the program <span>→</span>
            </a>
            <div class="banner-meta">
              16 weeks · 80 classes · Online &amp; Offline (Sector 2, Noida) · 100% Job Assistance
            </div>
          </div>

          <div class="tilted-card">
            <span class="tilted-eyebrow">CAREER-READY COHORT</span>
            <h3>Build real-world analytics portfolios</h3>
            <p>
              Work on real datasets, defend dashboards in mentor reviews, and unlock paid internship &amp; hiring drive tracks.
            </p>
            <div class="tilted-pill">For graduates &amp; working pros</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. EXPLORE OUR CENTRES (Visible in Screenshot 1) -->
    <section class="sc-section sc-section--muted" id="explore-centres">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">EXPLORE OUR CENTRES</span>
          <h2 class="sc-section-title">Offline Skill Centre &amp; Live Online Studio</h2>
          <p class="sc-section-subtitle">
            Attend in-person practical labs in Noida or join live interactive sessions with 1-year recorded access and unlimited backup classes.
          </p>
        </div>

        <div class="centres-grid">
          <div class="centre-card sc-card" appScrollReveal [revealDelay]="60">
            <span class="sc-badge">Flagship Offline Campus</span>
            <h3>SkillCure Academy — Sector 2, Noida</h3>
            <p>
              <strong>Address:</strong> A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301
            </p>
            <ul class="centre-list">
              <li>✓ Directly below Sector 15 Metro Station (Blue Line)</li>
              <li>✓ Hands-on classroom labs for Data, SAP ERP, Tally &amp; Design</li>
              <li>✓ In-person doubt clearing, presentations &amp; mock interviews</li>
            </ul>
            <div class="centre-actions">
              <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open('', 'Book a Noida Campus Visit')">
                Book Campus Visit
              </button>
              <a
                href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn sc-btn--outline"
              >
                Directions ↗
              </a>
            </div>
          </div>

          <div class="centre-card sc-card" appScrollReveal [revealDelay]="140">
            <span class="sc-badge sc-badge--success">Live Interactive Online</span>
            <h3>Hybrid &amp; Live Online Cohorts</h3>
            <p>
              <strong>Flexible Access:</strong> Real-time mentor-led classes from anywhere in India with full LMS backup support.
            </p>
            <ul class="centre-list">
              <li>✓ 1-year course access with full session recordings</li>
              <li>✓ Unlimited backup classes if you miss a live session</li>
              <li>✓ Same 15+ projects, mock panels &amp; monthly hiring drives</li>
            </ul>
            <div class="centre-actions">
              <a routerLink="/courses" [queryParams]="{ mode: 'Online' }" class="sc-btn sc-btn--outline">
                Explore Online Batches
              </a>
              <a
                href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20please%20share%20online%20and%20offline%20batch%20timings."
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn sc-btn--whatsapp"
              >
                WhatsApp Counsellor
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. ABOUT / WHY CHOOSE US -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">WHY CHOOSE SKILLCURE</span>
          <h2 class="sc-section-title">Practical Training Built for Real Employment</h2>
          <p class="sc-section-subtitle centered-sub">
            Founded by Richa Singh and mentored by industry practitioners with 7–14 years of corporate delivery experience.
          </p>
        </div>

        <div class="feature-grid">
          <div class="feature-card sc-card" appScrollReveal [revealDelay]="40">
            <div class="feature-icon">01</div>
            <h3>Practical Real-Time Projects</h3>
            <p>Build 15+ real-world datasets, dashboards, and campaigns across 400+ tools instead of passive theory slides.</p>
          </div>
          <div class="feature-card sc-card" appScrollReveal [revealDelay]="100">
            <div class="feature-icon">02</div>
            <h3>Industry Mentors (7–14 Yrs)</h3>
            <p>Personalized mentorship and small-group feedback from enrolment through your final job offer.</p>
          </div>
          <div class="feature-card sc-card" appScrollReveal [revealDelay]="160">
            <div class="feature-icon">03</div>
            <h3>1-Year Unlimited Backup</h3>
            <p>Revisit recorded sessions and join unlimited backup classes so working pros and students never miss out.</p>
          </div>
          <div class="feature-card sc-card" appScrollReveal [revealDelay]="220">
            <div class="feature-icon">04</div>
            <h3>100% Job Assistance</h3>
            <p>ATS resume workshops, presentation clinics, regular mock interviews, and 45–60+ monthly hiring drives.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. OUR PROCESS / HOW IT WORKS -->
    <section class="sc-section sc-section--muted" id="how-it-works">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">OUR PROCESS</span>
          <h2 class="sc-section-title">How SkillCure Takes You from Beginner to Job-Ready</h2>
        </div>

        <div class="steps-grid">
          <div class="step-card sc-card" appScrollReveal [revealDelay]="50">
            <span class="step-num">Step 01</span>
            <h3>Free Career Counselling</h3>
            <p>Match your background and goal to the right program—Data, AI Marketing, SAP ERP, Tally, or Design.</p>
          </div>
          <div class="step-card sc-card" appScrollReveal [revealDelay]="110">
            <span class="step-num">Step 02</span>
            <h3>Live + Practical Labs</h3>
            <p>Master tools daily with guided classroom/online exercises and unlimited backup session support.</p>
          </div>
          <div class="step-card sc-card" appScrollReveal [revealDelay]="170">
            <span class="step-num">Step 03</span>
            <h3>Projects &amp; Presentations</h3>
            <p>Solve 15+ real industry cases and practice presenting your work clearly in front of mentors.</p>
          </div>
          <div class="step-card sc-card" appScrollReveal [revealDelay]="230">
            <span class="step-num">Step 04</span>
            <h3>Mock Panels &amp; Drives</h3>
            <p>Complete technical &amp; HR mock interviews and appear in 45–60+ monthly partner hiring drives.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 8. PARTNERS & TESTIMONIALS -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="section-header-row" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">TESTIMONIALS &amp; HIRING NETWORK</span>
            <h2 class="sc-section-title">What Our Learners Say (4.8 ★ · 164 Google Reviews)</h2>
            <p class="sc-section-subtitle">
              Real feedback from SkillCure Academy students on projects, presentations, and mock interview training.
            </p>
          </div>
          <a routerLink="/placements" class="sc-btn sc-btn--outline">Explore Placements →</a>
        </div>

        <div class="partners-row" appScrollReveal [revealDelay]="60">
          @for (partner of placements().partners; track partner.id) {
            <div class="partner-chip sc-card">
              <strong>{{ partner.logoText }}</strong>
              <span>{{ partner.industry }}</span>
            </div>
          }
        </div>

        <div class="testimonials-grid">
          @for (t of placements().testimonials; track t.id; let idx = $index) {
            <article class="testimonial-card sc-card" appScrollReveal [revealDelay]="idx * 70">
              <div class="t-top">
                <div class="t-avatar">{{ t.studentName.charAt(0) }}</div>
                <div>
                  <strong>{{ t.studentName }}</strong>
                  <small>{{ t.courseTitle }}</small>
                </div>
                <span class="stars" aria-label="5 out of 5 stars">★★★★★</span>
              </div>
              <p class="quote">“{{ t.quote }}”</p>
              <span class="t-source">{{ t.placedRole }}</span>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 9. UPCOMING BATCHES -->
    <section class="sc-section sc-section--muted" id="upcoming-batches">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">COHORT CALENDAR</span>
          <h2 class="sc-section-title">Upcoming Batches in Noida &amp; Live Online</h2>
          <p class="sc-section-subtitle">
            Reserve your seat or schedule a free demo session before cohorts close.
          </p>
        </div>

        <div class="batches-grid">
          @for (batch of batches(); track batch.batchCode; let idx = $index) {
            <div class="batch-card sc-card" appScrollReveal [revealDelay]="idx * 80">
              <div class="batch-top">
                <span class="sc-badge">{{ batch.deliveryMode }}</span>
                <span class="sc-badge sc-badge--success">{{ batch.seatsRemaining }} Seats Available</span>
              </div>
              <h3>{{ batch.courseTitle }}</h3>
              <p class="batch-name">{{ batch.batchName }}</p>
              <ul class="batch-details">
                <li><strong>Starts:</strong> {{ batch.startDate | date:'mediumDate' }}</li>
                <li><strong>Format:</strong> {{ batch.scheduleText }}</li>
                <li><strong>Campus:</strong> {{ batch.centreName }}</li>
              </ul>
              <button
                type="button"
                class="sc-btn sc-btn--primary"
                (click)="modal.open(batch.courseSlug, 'Reserve Seat: ' + batch.courseTitle)"
              >
                Reserve Counselling Slot →
              </button>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 10. FAQ ACCORDION -->
    <section class="sc-section" id="faqs">
      <div class="sc-container faq-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">COMMON QUESTIONS</span>
          <h2 class="sc-section-title">Frequently Asked Questions</h2>
          <p class="sc-section-subtitle">
            Clear answers about our Noida institute, backup classes, placement assistance, and batch formats.
          </p>
          <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open()">
            Ask a Counsellor Directly
          </button>
        </div>

        <div class="faq-list" appScrollReveal [revealDelay]="100">
          @for (faq of faqs(); track faq.id) {
            <div class="faq-item sc-card">
              <button
                type="button"
                class="faq-question"
                (click)="toggleFaq(faq.id)"
                [attr.aria-expanded]="openFaqId() === faq.id"
              >
                <span>{{ faq.question }}</span>
                <span class="faq-toggle">{{ openFaqId() === faq.id ? '−' : '+' }}</span>
              </button>
              @if (openFaqId() === faq.id) {
                <div class="faq-answer">{{ faq.answer }}</div>
              }
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 11. CONTACT / CTA BANNER -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container location-banner sc-card" appScrollReveal>
        <div>
          <span class="sc-eyebrow">Get Expert Guidance — Call or WhatsApp Today</span>
          <h2>Ready to Start Your Career Journey with SkillCure Academy?</h2>
          <p>
            Visit our Sector 2, Noida centre below Sector 15 Metro Station or speak with our counsellor for a personalized roadmap.
          </p>
          <div class="location-meta">
            <span><strong>Address:</strong> A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301</span>
            <span><strong>Phone / Email:</strong> +91 85953 85355 · Skillcureacademy&#64;gmail.com</span>
          </div>
        </div>
        <div class="location-actions">
          <a routerLink="/contact" class="sc-btn sc-btn--primary">Contact &amp; Map →</a>
          <a
            href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20please%20share%20course%20and%20batch%20details."
            target="_blank"
            rel="noopener noreferrer"
            class="sc-btn sc-btn--whatsapp"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* HERO */
    .hero-section {
      position: relative;
      overflow: hidden;
      padding: 54px 0 72px;
      border-bottom: 1px solid var(--sc-border);
    }
    .hero-orb {
      position: absolute;
      border-radius: 999px;
      filter: blur(70px);
      opacity: 0.45;
      pointer-events: none;
      animation: floatOrb 10s ease-in-out infinite alternate;
    }
    .hero-orb--blue {
      width: 380px;
      height: 380px;
      background: #bfdbfe;
      top: -110px;
      right: -60px;
    }
    .hero-orb--purple {
      width: 320px;
      height: 320px;
      background: #ddd6fe;
      bottom: -120px;
      left: -80px;
      animation-delay: 2s;
    }
    @keyframes floatOrb {
      from { transform: translate(0, 0) scale(1); }
      to { transform: translate(22px, 18px) scale(1.08); }
    }
    .hero-enter {
      animation: heroIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .hero-enter-delayed {
      animation: heroIn 0.8s 0.12s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes heroIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .hero-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 40px;
      align-items: start;
    }
    .trust-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #fff;
      border: 1px solid var(--sc-border);
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 0.82rem;
      color: var(--sc-slate-700);
      box-shadow: var(--sc-shadow-sm);
      margin-bottom: 20px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #16a34a;
      box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.18);
    }
    .hero-copy h1 {
      font-size: clamp(2.1rem, 4vw, 3.25rem);
      font-weight: 800;
      margin-bottom: 18px;
    }
    .hero-lead {
      font-size: 1.06rem;
      color: var(--sc-slate-600);
      margin: 0 0 28px;
      max-width: 580px;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 30px;
    }
    .hero-trust-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      padding-top: 22px;
      border-top: 1px solid var(--sc-border);
    }
    .trust-chip {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .chip-icon {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      font-weight: 800;
      font-size: 0.78rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .trust-chip strong {
      display: block;
      font-size: 0.88rem;
    }
    .trust-chip small {
      color: var(--sc-slate-500);
      font-size: 0.77rem;
    }
    .hero-right {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .spotlight-stack {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .spot-card {
      padding: 16px;
      border-radius: 16px;
      color: #fff;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .spot-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-lg);
    }
    .spot-card--blue {
      background: linear-gradient(135deg, #103c8a 0%, #2563eb 100%);
    }
    .spot-card--purple {
      background: linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%);
    }
    .spot-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .spot-label {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 800;
      font-size: 1.05rem;
    }
    .spot-arrow {
      width: 26px;
      height: 26px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      display: grid;
      place-items: center;
      font-size: 0.85rem;
    }
    .spot-card p {
      margin: 0;
      font-size: 0.79rem;
      color: rgba(255, 255, 255, 0.88);
      line-height: 1.4;
    }
    .spot-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: auto;
    }
    .spot-tags span {
      font-size: 0.68rem;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.16);
      padding: 3px 8px;
      border-radius: 999px;
    }
    .hero-form-card {
      padding: 22px 24px;
      box-shadow: var(--sc-shadow-lg);
      background: rgba(255, 255, 255, 0.96);
    }
    .form-card-head h2 {
      font-size: 1.25rem;
      font-weight: 800;
      margin-bottom: 4px;
    }
    .form-card-head p {
      margin: 0 0 14px;
      font-size: 0.86rem;
      color: var(--sc-slate-600);
    }

    /* IMPACT CREATED (Connected Dark Navy Banner from Screenshot 5) */
    .impact-section {
      padding: 56px 0 42px;
      background: #fff;
    }
    .center-head {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .centered-sub {
      text-align: center;
      margin-left: auto;
      margin-right: auto;
    }
    .impact-board {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    .impact-tile {
      position: relative;
      background: linear-gradient(145deg, #0b2c66 0%, #103d8c 100%);
      color: #fff;
      padding: 28px 18px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 14px 30px -12px rgba(11, 44, 102, 0.45);
      transition: transform 0.22s ease;
    }
    .impact-tile:hover {
      transform: translateY(-4px);
    }
    .impact-tile strong {
      display: block;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: clamp(1.7rem, 2.5vw, 2.25rem);
      font-weight: 800;
      margin-bottom: 4px;
    }
    .impact-tile span {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #bfdbfe;
    }
    .impact-footnote {
      text-align: center;
      font-size: 0.84rem;
      color: var(--sc-slate-500);
      margin: 16px 0 0;
    }
    .impact-footnote a {
      color: var(--sc-primary);
      font-weight: 600;
      text-decoration: underline;
    }

    /* COURSES SHOWCASE (Screenshots 3 & 4) */
    .mode-switcher-wrap {
      display: flex;
      justify-content: center;
      margin-bottom: 20px;
    }
    .mode-switcher {
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      background: #fff;
      padding: 6px;
      border-radius: 14px;
      border: 1px solid var(--sc-border);
      box-shadow: var(--sc-shadow-md);
    }
    .mode-tab {
      border: none;
      background: transparent;
      padding: 10px 20px;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--sc-slate-600);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .mode-tab.active {
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
    }
    .category-pills {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 26px;
    }
    .pill {
      border: 1px solid var(--sc-border);
      background: #fff;
      color: var(--sc-slate-700);
      padding: 7px 15px;
      border-radius: 999px;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pill.active,
    .pill:hover {
      background: var(--sc-primary);
      border-color: var(--sc-primary);
      color: #fff;
    }
    .courses-frame {
      padding: 26px;
      border-radius: 22px;
      box-shadow: var(--sc-shadow-md);
    }
    .courses-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .frame-footer {
      text-align: center;
      margin-top: 24px;
    }

    /* FELLOWSHIP / FLAGSHIP BANNER (Screenshots 1 & 2) */
    .spotlight-section {
      padding: 36px 0 72px;
    }
    .fellowship-banner {
      background: linear-gradient(120deg, #1d4ed8 0%, #2563eb 55%, #1e40af 100%);
      border-radius: 22px;
      padding: 44px 48px;
      color: #fff;
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 36px;
      align-items: center;
      box-shadow: 0 24px 48px -14px rgba(29, 78, 216, 0.45);
      overflow: hidden;
    }
    .new-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      margin-bottom: 14px;
    }
    .new-badge span {
      background: #7c3aed;
      padding: 3px 9px;
      border-radius: 999px;
    }
    .fellowship-copy h2 {
      font-size: clamp(1.75rem, 3vw, 2.45rem);
      font-weight: 800;
      margin-bottom: 12px;
      color: #fff;
    }
    .fellowship-copy p {
      margin: 0 0 22px;
      color: rgba(255, 255, 255, 0.9);
      max-width: 520px;
    }
    .banner-cta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #fff;
      color: #1d4ed8;
      font-weight: 700;
      padding: 13px 24px;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.2);
      transition: transform 0.2s ease;
    }
    .banner-cta:hover {
      transform: translateY(-2px);
    }
    .banner-meta {
      margin-top: 16px;
      font-size: 0.82rem;
      color: rgba(255, 255, 255, 0.82);
    }
    .tilted-card {
      background: #fff;
      color: var(--sc-navy);
      padding: 28px;
      border-radius: 18px;
      box-shadow: 0 24px 40px rgba(15, 23, 42, 0.28);
      transform: rotate(2.4deg);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .fellowship-banner:hover .tilted-card {
      transform: rotate(0deg) translateY(-4px);
    }
    .tilted-eyebrow {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #2563eb;
      display: block;
      margin-bottom: 8px;
    }
    .tilted-card h3 {
      font-size: 1.4rem;
      font-weight: 800;
      margin-bottom: 10px;
    }
    .tilted-card p {
      margin: 0 0 18px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .tilted-pill {
      display: inline-block;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 700;
      font-size: 0.82rem;
      padding: 8px 14px;
      border-radius: 999px;
    }

    /* CENTRES, FEATURES, STEPS, PARTNERS, TESTIMONIALS, BATCHES, FAQS */
    .centres-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 22px;
    }
    .centre-card {
      padding: 28px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .centre-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 0.92rem;
      color: var(--sc-slate-700);
      flex: 1;
    }
    .centre-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 8px;
    }
    .feature-grid,
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .feature-card,
    .step-card {
      padding: 24px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .feature-card:hover,
    .step-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .feature-icon {
      width: 40px;
      height: 40px;
      border-radius: 11px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      font-weight: 800;
      display: grid;
      place-items: center;
      margin-bottom: 14px;
    }
    .step-num {
      display: inline-block;
      font-size: 0.76rem;
      font-weight: 800;
      text-transform: uppercase;
      color: var(--sc-primary);
      margin-bottom: 8px;
    }
    .feature-card h3,
    .step-card h3 {
      font-size: 1.08rem;
      margin-bottom: 8px;
    }
    .feature-card p,
    .step-card p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--sc-slate-600);
    }
    .section-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
    }
    .partners-row {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 12px;
      margin-bottom: 26px;
    }
    .partner-chip {
      padding: 15px 10px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .partner-chip strong {
      font-size: 0.82rem;
      letter-spacing: 0.04em;
      color: var(--sc-deep-blue);
    }
    .partner-chip span {
      font-size: 0.73rem;
      color: var(--sc-slate-500);
    }
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }
    .testimonial-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .testimonial-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .t-top {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .t-avatar {
      width: 38px;
      height: 38px;
      border-radius: 999px;
      background: var(--sc-primary);
      color: #fff;
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .t-top strong {
      display: block;
      font-size: 0.92rem;
    }
    .t-top small {
      color: var(--sc-slate-500);
      font-size: 0.76rem;
    }
    .stars {
      margin-left: auto;
      color: #f59e0b;
      font-size: 0.88rem;
    }
    .quote {
      margin: 0;
      font-size: 0.9rem;
      color: var(--sc-slate-700);
      flex: 1;
    }
    .t-source {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--sc-primary);
    }
    .batches-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .batch-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .batch-top {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .batch-name {
      margin: 0;
      font-size: 0.85rem;
      color: var(--sc-slate-500);
    }
    .batch-details {
      list-style: none;
      padding: 0;
      margin: 4px 0 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.88rem;
      color: var(--sc-slate-700);
      flex: 1;
    }
    .faq-container {
      display: grid;
      grid-template-columns: 0.9fr 1.1fr;
      gap: 36px;
      align-items: start;
    }
    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .faq-question {
      width: 100%;
      background: #fff;
      border: none;
      padding: 18px 20px;
      text-align: left;
      font-family: inherit;
      font-size: 0.98rem;
      font-weight: 700;
      color: var(--sc-navy);
      display: flex;
      justify-content: space-between;
      gap: 14px;
      cursor: pointer;
    }
    .faq-toggle {
      color: var(--sc-primary);
      font-size: 1.2rem;
    }
    .faq-answer {
      padding: 0 20px 18px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .location-banner {
      padding: 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 24px;
      background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
    }
    .location-banner h2 {
      font-size: 1.65rem;
      margin-bottom: 8px;
    }
    .location-banner p {
      margin: 0 0 14px;
      color: var(--sc-slate-600);
    }
    .location-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0.9rem;
      color: var(--sc-slate-700);
    }
    .location-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    @media (max-width: 1080px) {
      .hero-grid,
      .fellowship-banner,
      .faq-container {
        grid-template-columns: 1fr;
      }
      .courses-grid,
      .testimonials-grid,
      .batches-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .impact-board,
      .feature-grid,
      .steps-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .partners-row {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    @media (max-width: 680px) {
      .spotlight-stack,
      .hero-trust-row,
      .centres-grid,
      .courses-grid,
      .testimonials-grid,
      .batches-grid,
      .impact-board,
      .feature-grid,
      .steps-grid,
      .partners-row {
        grid-template-columns: 1fr;
      }
      .courses-frame,
      .fellowship-banner,
      .location-banner {
        padding: 20px;
      }
      .tilted-card {
        transform: none;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);

  readonly categories = signal<CourseCategory[]>([]);
  readonly allCourses = signal<CourseSummary[]>([]);
  readonly batches = signal<PublicBatch[]>([]);
  readonly faqs = signal<FaqItem[]>([]);
  readonly placements = signal<PlacementHighlights>({ partners: [], hiringDrives: [], testimonials: [] });

  readonly selectedCategory = signal<string>('');
  readonly courseViewMode = signal<'popular' | 'all' | 'noida'>('popular');
  readonly openFaqId = signal<number | null>(1);

  readonly visibleCourses = computed(() => {
    const cat = this.selectedCategory();
    const mode = this.courseViewMode();
    let list = this.allCourses();

    if (cat) {
      list = list.filter((c) => c.categorySlug === cat);
    } else if (mode === 'popular') {
      list = list.filter((c) => c.popular);
    } else if (mode === 'noida') {
      list = list.filter((c) => c.deliveryMode.toLowerCase().includes('noida'));
    }

    return mode === 'popular' && !cat ? list.slice(0, 6) : list;
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Best IT Training Institute in Noida',
      'SkillCure Academy offers job-ready courses in Data Analytics, Data Science, AI + Digital Marketing, SAP S/4HANA, Tally + GST, and Graphic Design in Noida & Live Online.'
    );
    this.api.getCategories().subscribe((d) => this.categories.set(d));
    this.api.getCourses().subscribe((d) => this.allCourses.set(d));
    this.api.getUpcomingBatches().subscribe((d) => this.batches.set(d));
    this.api.getFaqs().subscribe((d) => this.faqs.set(d));
    this.api.getPlacements().subscribe((d) => this.placements.set(d));
  }

  setCourseViewMode(mode: 'popular' | 'all' | 'noida'): void {
    this.courseViewMode.set(mode);
    if (mode !== 'popular') {
      this.selectedCategory.set('');
    }
  }

  toggleFaq(id: number): void {
    this.openFaqId.set(this.openFaqId() === id ? null : id);
  }
}
