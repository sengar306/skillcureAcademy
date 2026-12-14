import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { EnquiryFormComponent } from '../../../shared/components/enquiry-form/enquiry-form.component';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { MagneticDirective } from '../../../shared/directives/magnetic.directive';
import { Tilt3dDirective } from '../../../shared/directives/tilt-3d.directive';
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
    CountUpDirective,
    MagneticDirective,
    Tilt3dDirective
  ],
  template: `
    <!-- 1. HERO SECTION (Stripe / Linear / Framer inspired) -->
    <section class="hero-section sc-grid-bg" (mousemove)="onHeroMouseMove($event)">
      <div
        class="hero-spotlight"
        [style.--hx.px]="heroMouseX()"
        [style.--hy.px]="heroMouseY()"
        aria-hidden="true"
      ></div>
      <div
        class="hero-orb hero-orb--blue"
        [style.transform]="'translate3d(0, ' + (scrollY() * 0.14) + 'px, 0)'"
        aria-hidden="true"
      ></div>
      <div
        class="hero-orb hero-orb--purple"
        [style.transform]="'translate3d(0, ' + (scrollY() * -0.1) + 'px, 0)'"
        aria-hidden="true"
      ></div>

      <div class="sc-container hero-grid">
        <!-- Left Copy with Split-Text Staggered Headline Reveal -->
        <div class="hero-copy">
          <div class="trust-pill hero-stagger" style="animation-delay: 40ms">
            <span class="pulse-dot" aria-hidden="true"></span>
            <span>Govt. of India Registered · <strong>4.8 ★</strong> ·</span>
            <span class="rotating-track">{{ activeTrack() }}</span>
          </div>

          <h1 class="split-headline">
            @for (word of headlineWords; track word.text + $index; let idx = $index) {
              <span
                class="split-word"
                [class.sc-gradient-text]="word.gradient"
                [style.animation-delay]="(80 + idx * 55) + 'ms'"
              >{{ word.text }}</span>{{ ' ' }}
            }
          </h1>

          <p class="hero-lead hero-stagger" style="animation-delay: 420ms">
            Gain job-ready skills in Data Analytics (Gen AI), Advance Data Science, AI + Digital Marketing, SAP S/4HANA, and Tally + GST at SkillCure Academy Noida &amp; Live Online.
          </p>

          <div class="hero-actions hero-stagger" style="animation-delay: 520ms">
            <a routerLink="/courses" class="sc-btn sc-btn--primary" appMagnetic>
              Explore Courses <span>→</span>
            </a>
            <button
              type="button"
              class="sc-btn sc-btn--outline"
              appMagnetic
              (click)="modal.open('', 'Get Free Career Consultancy')"
            >
              Get Free Consultancy
            </button>
          </div>

          <div class="hero-trust-row hero-stagger" style="animation-delay: 620ms">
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

        <!-- Right Column: 3D Layered Career Launchpad Mockup + Quick Callback Card -->
        <div class="hero-right hero-stagger" style="animation-delay: 260ms">
          <div class="mockup-deck" appTilt3d [maxTilt]="4">
            <div class="mockup-topbar">
              <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
              <span class="mockup-title">skillcureacademy.com · Career Launchpad</span>
              <span class="mockup-live">● LIVE COHORTS</span>
            </div>

            <div class="mockup-cards">
              <a routerLink="/courses" class="spot-card spot-card--blue">
                <div class="spot-head">
                  <span class="spot-label">Courses</span>
                  <span class="spot-arrow">↗</span>
                </div>
                <p>Data, AI, SAP, Digital Marketing &amp; Tally programs.</p>
                <div class="spot-tags">
                  <span>Data Analytics</span><span>Data Science</span><span>SAP FICO</span>
                </div>
              </a>

              <a routerLink="/placements" fragment="hiring-drives" class="spot-card spot-card--purple">
                <div class="spot-head">
                  <span class="spot-label">Hiring Drives</span>
                  <span class="spot-arrow">↗</span>
                </div>
                <p>Mock interviews &amp; 45–60+ monthly partner drives.</p>
                <div class="spot-tags">
                  <span>1,200+ Placed</span><span>12 LPA Top</span><span>500+ Partners</span>
                </div>
              </a>
            </div>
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

      <!-- Scroll Indicator -->
      <a href="#impact-created" class="scroll-indicator" aria-label="Scroll to explore SkillCure Academy">
        <span class="mouse-outline" aria-hidden="true"><span class="mouse-wheel"></span></span>
        <span>Scroll to explore</span>
      </a>
    </section>

    <!-- 2. TRUSTED BY / HIRING NETWORK MARQUEE -->
    <section class="trusted-strip">
      <div class="sc-container">
        <p class="trusted-label">TRUSTED BY 1,200+ LEARNERS &amp; 500+ HIRING PARTNERS ACROSS INDIA</p>
        <div class="marquee-wrap" aria-label="SkillCure hiring domains">
          <div class="marquee-track">
            @for (partner of placements().partners; track partner.id) {
              <div class="partner-chip sc-card">
                <strong>{{ partner.logoText }}</strong>
                <span>{{ partner.industry }}</span>
              </div>
            }
            @for (partner of placements().partners; track 'dup-' + partner.id) {
              <div class="partner-chip sc-card" aria-hidden="true">
                <strong>{{ partner.logoText }}</strong>
                <span>{{ partner.industry }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 3. IMPACT CREATED (Animated Counters + 3D Tilt) -->
    <section class="impact-section" id="impact-created">
      <div class="sc-container" appScrollReveal revealStyle="zoom">
        <div class="center-head">
          <span class="sc-eyebrow-line">IMPACT CREATED</span>
        </div>

        <div class="impact-board">
          <div class="impact-tile" appTilt3d [maxTilt]="5">
            <strong [appCountUp]="1200" suffix="+">1,200+</strong>
            <span>STUDENTS PLACED</span>
          </div>
          <div class="impact-tile" appTilt3d [maxTilt]="5">
            <strong [appCountUp]="6.5" [decimals]="1" prefix="₹ " suffix=" LPA">₹ 6.5 LPA</strong>
            <span>AVERAGE PACKAGE</span>
          </div>
          <div class="impact-tile" appTilt3d [maxTilt]="5">
            <strong [appCountUp]="12" prefix="₹ " suffix=" LPA">₹ 12 LPA</strong>
            <span>HIGHEST PACKAGE</span>
          </div>
          <div class="impact-tile" appTilt3d [maxTilt]="5">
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

    <!-- 4. ABOUT / INTRODUCTION BENTO -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container about-bento">
        <div class="about-copy" appScrollReveal revealStyle="left">
          <span class="sc-eyebrow-line sc-eyebrow-line--left">ABOUT SKILLCURE ACADEMY</span>
          <h2 class="sc-section-title">Built to Turn Classroom Learning into Real Offers</h2>
          <p class="about-desc">
            SkillCure Academy (Govt. of India Registered Institute) trains students, fresh graduates, and working professionals in Noida &amp; Live Online—combining practical tool labs, 15+ real business projects, presentations, and mock interviews.
          </p>
          <div class="about-actions">
            <a routerLink="/about" class="sc-btn sc-btn--primary" appMagnetic>Meet Our Founders &amp; Mentors →</a>
            <a routerLink="/certificate" class="sc-btn sc-btn--outline">Verify Certificate</a>
          </div>
        </div>

        <div class="about-cards" appScrollReveal revealStyle="right" [revealDelay]="100">
          <div class="bento-mini sc-card" appTilt3d [maxTilt]="5">
            <span class="sc-badge">Leadership</span>
            <h3>Richa Singh &amp; Akhilendra Chouhan</h3>
            <p>Founder &amp; Industry Mentor guiding learners with 7–14 years faculty experience.</p>
          </div>
          <div class="bento-mini sc-card" appTilt3d [maxTilt]="5">
            <span class="sc-badge sc-badge--success">4.8 ★ Google Rating</span>
            <h3>164+ Verified Reviews</h3>
            <p>Praised for patient trainers, real-time projects, and interview mock drills.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. FEATURED COURSES SHOWCASE -->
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

        <div class="category-pills" appScrollReveal [revealDelay]="110">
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

        <div class="courses-frame sc-card" appScrollReveal [revealDelay]="140">
          <div class="courses-grid">
            @for (course of visibleCourses(); track course.slug) {
              <app-course-card [course]="course" />
            }
          </div>

          <div class="frame-footer">
            <a routerLink="/courses" class="sc-btn sc-btn--outline" appMagnetic>
              Search &amp; Compare All 13 Programs →
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. FEATURED FLAGSHIP SHOWCASE BANNER -->
    <section class="sc-section spotlight-section">
      <div class="sc-container" appScrollReveal revealStyle="zoom">
        <div class="fellowship-banner">
          <div class="fellowship-copy">
            <span class="new-badge"><span>FLAGSHIP</span> AT SKILLCURE NOIDA</span>
            <h2>Data Analytics with Gen AI &amp; Paid Internship.</h2>
            <p>
              Master Excel, SQL, Power BI, Python &amp; 100+ AI tools through 15+ real business datasets, live presentations, and mock interviews.
            </p>
            <a routerLink="/courses/data-analytics" class="banner-cta" appMagnetic>
              Explore the program <span>→</span>
            </a>
            <div class="banner-meta">
              16 weeks · 80 classes · Online &amp; Offline (Sector 2, Noida) · 100% Job Assistance
            </div>
          </div>

          <div class="tilted-card" appTilt3d [maxTilt]="6">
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

    <!-- 7. WHY CHOOSE SKILLCURE (Bento with 3D Tilt & Spotlight) -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">WHY CHOOSE SKILLCURE</span>
          <h2 class="sc-section-title">Practical Training Built for Real Employment</h2>
          <p class="sc-section-subtitle centered-sub">
            Every program combines practitioner mentorship, hands-on tools, unlimited backup classes, and structured interview prep.
          </p>
        </div>

        <div class="feature-grid">
          <div class="feature-card spotlight-card sc-card" appScrollReveal [revealDelay]="40" appTilt3d [maxTilt]="5">
            <div class="feature-icon">01</div>
            <h3>Practical Real-Time Projects</h3>
            <p>Build 15+ real-world datasets, dashboards, and campaigns across 400+ tools instead of passive theory slides.</p>
          </div>
          <div class="feature-card spotlight-card sc-card" appScrollReveal [revealDelay]="100" appTilt3d [maxTilt]="5">
            <div class="feature-icon">02</div>
            <h3>Industry Mentors (7–14 Yrs)</h3>
            <p>Personalized mentorship and small-group feedback from enrolment through your final job offer.</p>
          </div>
          <div class="feature-card spotlight-card sc-card" appScrollReveal [revealDelay]="160" appTilt3d [maxTilt]="5">
            <div class="feature-icon">03</div>
            <h3>1-Year Unlimited Backup</h3>
            <p>Revisit recorded sessions and join unlimited backup classes so working pros and students never miss out.</p>
          </div>
          <div class="feature-card spotlight-card sc-card" appScrollReveal [revealDelay]="220" appTilt3d [maxTilt]="5">
            <div class="feature-icon">04</div>
            <h3>100% Job Assistance</h3>
            <p>ATS resume workshops, presentation clinics, regular mock interviews, and 45–60+ monthly hiring drives.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 8. HOW IT WORKS + EXPLORE OUR CENTRES -->
    <section class="sc-section" id="how-it-works">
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

        <div class="centres-divider" id="explore-centres"></div>

        <div class="centres-grid">
          <div class="centre-card sc-card" appScrollReveal revealStyle="left" [revealDelay]="60">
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
              <button type="button" class="sc-btn sc-btn--primary" appMagnetic (click)="modal.open('', 'Book a Noida Campus Visit')">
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

          <div class="centre-card sc-card" appScrollReveal revealStyle="right" [revealDelay]="140">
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
            <div class="batch-card sc-card" appScrollReveal [revealDelay]="idx * 80" appTilt3d [maxTilt]="4">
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
                appMagnetic
                (click)="modal.open(batch.courseSlug, 'Reserve Seat: ' + batch.courseTitle)"
              >
                Reserve Counselling Slot →
              </button>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 10. TESTIMONIALS -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="section-header-row" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">STUDENT REVIEWS</span>
            <h2 class="sc-section-title">What Our Learners Say (4.8 ★ · 164 Google Reviews)</h2>
            <p class="sc-section-subtitle">
              Verified student stories on practical projects, presentations, and mock interview training.
            </p>
          </div>
          <a routerLink="/placements" class="sc-btn sc-btn--outline">Explore Placements →</a>
        </div>

        <div class="testimonials-grid">
          @for (t of placements().testimonials; track t.id; let idx = $index) {
            <article class="testimonial-card spotlight-card sc-card" appScrollReveal [revealDelay]="idx * 70" appTilt3d [maxTilt]="4">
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

    <!-- 11. FAQ ACCORDION -->
    <section class="sc-section sc-section--muted" id="faqs">
      <div class="sc-container faq-container">
        <div appScrollReveal revealStyle="left">
          <span class="sc-eyebrow-line sc-eyebrow-line--left">COMMON QUESTIONS</span>
          <h2 class="sc-section-title">Frequently Asked Questions</h2>
          <p class="sc-section-subtitle">
            Clear answers about our Noida institute, backup classes, placement assistance, and batch formats.
          </p>
          <button type="button" class="sc-btn sc-btn--primary" appMagnetic (click)="modal.open()">
            Ask a Counsellor Directly
          </button>
        </div>

        <div class="faq-list" appScrollReveal revealStyle="right" [revealDelay]="90">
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

    <!-- 12. STRONG FINAL CTA SECTION -->
    <section class="sc-section">
      <div class="sc-container location-banner sc-card" appScrollReveal revealStyle="zoom">
        <div>
          <span class="sc-eyebrow">Get Expert Guidance — Call or WhatsApp Today</span>
          <h2>Ready to Launch Your Career with SkillCure Academy?</h2>
          <p>
            Visit our Sector 2, Noida centre below Sector 15 Metro Station or book a free 1-on-1 career consultancy call.
          </p>
          <div class="location-meta">
            <span><strong>Address:</strong> A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301</span>
            <span><strong>Phone / Email:</strong> +91 85953 85355 · Skillcureacademy&#64;gmail.com</span>
          </div>
        </div>
        <div class="location-actions">
          <button type="button" class="sc-btn sc-btn--primary" appMagnetic (click)="modal.open()">
            Get Free Consultancy →
          </button>
          <a routerLink="/contact" class="sc-btn sc-btn--outline">Contact &amp; Map</a>
          <a
            href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20please%20share%20course%20and%20batch%20details."
            target="_blank"
            rel="noopener noreferrer"
            class="sc-btn sc-btn--whatsapp"
          >
            WhatsApp Us
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* HERO + SPOTLIGHT + SPLIT-TEXT */
    .hero-section {
      position: relative;
      overflow: hidden;
      padding: 46px 0 68px;
      border-bottom: 1px solid var(--sc-border);
    }
    .hero-spotlight {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        520px circle at var(--hx, 65%) var(--hy, 35%),
        rgba(37, 99, 235, 0.11),
        rgba(124, 58, 237, 0.05) 40%,
        transparent 72%
      );
      transition: background 0.12s linear;
    }
    .hero-orb {
      position: absolute;
      border-radius: 999px;
      filter: blur(72px);
      opacity: 0.45;
      pointer-events: none;
      will-change: transform;
    }
    .hero-orb--blue {
      width: 400px;
      height: 400px;
      background: #bfdbfe;
      top: -120px;
      right: -60px;
    }
    .hero-orb--purple {
      width: 340px;
      height: 340px;
      background: #ddd6fe;
      bottom: -130px;
      left: -80px;
    }
    .hero-stagger {
      opacity: 0;
      animation: heroFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes heroFadeUp {
      from { opacity: 0; transform: translateY(18px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .split-headline {
      font-size: clamp(2.15rem, 4.1vw, 3.3rem);
      font-weight: 800;
      margin-bottom: 18px;
      line-height: 1.14;
    }
    .split-word {
      display: inline-block;
      opacity: 0;
      transform: translateY(20px);
      animation: wordReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes wordReveal {
      to { opacity: 1; transform: translateY(0); }
    }
    .hero-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      gap: 40px;
      align-items: start;
    }
    .trust-pill {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(8px);
      border: 1px solid var(--sc-border);
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 0.82rem;
      color: var(--sc-slate-700);
      box-shadow: var(--sc-shadow-sm);
      margin-bottom: 18px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #16a34a;
      animation: pulseRing 2s ease-in-out infinite;
    }
    @keyframes pulseRing {
      0%, 100% { box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.24); }
      50% { box-shadow: 0 0 0 8px rgba(22, 163, 74, 0.05); }
    }
    .rotating-track {
      color: var(--sc-primary);
      font-weight: 700;
    }
    .hero-lead {
      font-size: 1.06rem;
      color: var(--sc-slate-600);
      margin: 0 0 26px;
      max-width: 580px;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 28px;
    }
    .hero-trust-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      padding-top: 20px;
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
      font-size: 0.76rem;
    }

    /* 3D MOCKUP DECK */
    .hero-right {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .mockup-deck {
      background: #0f172a;
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 18px;
      padding: 14px;
      box-shadow: 0 26px 56px -18px rgba(15, 23, 42, 0.38);
    }
    .mockup-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 2px 4px 12px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      margin-bottom: 12px;
    }
    .dots {
      display: flex;
      gap: 5px;
    }
    .dots span {
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: #475569;
    }
    .dots span:nth-child(1) { background: #ef4444; }
    .dots span:nth-child(2) { background: #f59e0b; }
    .dots span:nth-child(3) { background: #22c55e; }
    .mockup-title {
      font-size: 0.72rem;
      color: #94a3b8;
      font-weight: 600;
    }
    .mockup-live {
      font-size: 0.66rem;
      font-weight: 700;
      color: #4ade80;
    }
    .mockup-cards {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .spot-card {
      padding: 14px;
      border-radius: 13px;
      color: #fff;
      display: flex;
      flex-direction: column;
      gap: 7px;
      transition: transform 0.25s ease;
    }
    .spot-card:hover {
      transform: translateY(-3px);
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
      font-size: 1rem;
    }
    .spot-arrow {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      display: grid;
      place-items: center;
      font-size: 0.8rem;
    }
    .spot-card p {
      margin: 0;
      font-size: 0.77rem;
      color: rgba(255, 255, 255, 0.88);
      line-height: 1.38;
    }
    .spot-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: auto;
    }
    .spot-tags span {
      font-size: 0.66rem;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.16);
      padding: 2px 7px;
      border-radius: 999px;
    }
    .hero-form-card {
      padding: 20px 22px;
      box-shadow: var(--sc-shadow-lg);
      background: rgba(255, 255, 255, 0.96);
    }
    .form-card-head h2 {
      font-size: 1.2rem;
      font-weight: 800;
      margin-bottom: 4px;
    }
    .form-card-head p {
      margin: 0 0 12px;
      font-size: 0.85rem;
      color: var(--sc-slate-600);
    }

    /* SCROLL INDICATOR */
    .scroll-indicator {
      position: relative;
      z-index: 2;
      margin: 28px auto 0;
      width: fit-content;
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--sc-slate-500);
    }
    .mouse-outline {
      width: 20px;
      height: 32px;
      border: 2px solid #94a3b8;
      border-radius: 999px;
      display: flex;
      justify-content: center;
      padding-top: 5px;
    }
    .mouse-wheel {
      width: 3px;
      height: 7px;
      border-radius: 2px;
      background: var(--sc-primary);
      animation: wheelScroll 1.6s ease-in-out infinite;
    }
    @keyframes wheelScroll {
      0% { opacity: 1; transform: translateY(0); }
      75% { opacity: 0.15; transform: translateY(10px); }
      100% { opacity: 0; transform: translateY(0); }
    }

    /* TRUSTED MARQUEE */
    .trusted-strip {
      padding: 28px 0 12px;
      background: #fff;
    }
    .trusted-label {
      text-align: center;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: var(--sc-slate-500);
      margin: 0 0 16px;
    }
    .marquee-wrap {
      overflow: hidden;
      mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
      -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
    }
    .marquee-track {
      display: flex;
      gap: 14px;
      width: max-content;
      animation: marqueeScroll 26s linear infinite;
    }
    .marquee-wrap:hover .marquee-track {
      animation-play-state: paused;
    }
    @keyframes marqueeScroll {
      from { transform: translateX(0); }
      to { transform: translateX(-50%); }
    }
    .partner-chip {
      min-width: 190px;
      padding: 14px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex-shrink: 0;
    }
    .partner-chip strong {
      font-size: 0.82rem;
      letter-spacing: 0.04em;
      color: var(--sc-deep-blue);
    }
    .partner-chip span {
      font-size: 0.72rem;
      color: var(--sc-slate-500);
    }

    /* IMPACT CREATED */
    .impact-section {
      padding: 46px 0 54px;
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
      gap: 12px;
      margin-top: 8px;
    }
    .impact-tile {
      background: linear-gradient(145deg, #0b2c66 0%, #103d8c 100%);
      color: #fff;
      padding: 28px 18px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 14px 30px -12px rgba(11, 44, 102, 0.45);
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

    /* ABOUT BENTO */
    .about-bento {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 32px;
      align-items: center;
    }
    .about-desc {
      margin: 0 0 22px;
      color: var(--sc-slate-600);
      font-size: 1.02rem;
    }
    .about-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .about-cards {
      display: grid;
      gap: 16px;
    }
    .bento-mini {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-start;
    }
    .bento-mini p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--sc-slate-600);
    }

    /* COURSES SHOWCASE */
    .mode-switcher-wrap {
      display: flex;
      justify-content: center;
      margin-bottom: 18px;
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
      margin-bottom: 24px;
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

    /* FLAGSHIP BANNER */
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

    /* SPOTLIGHT CARDS, PROCESS, CENTRES, BATCHES, TESTIMONIALS, FAQ */
    .spotlight-card {
      position: relative;
      overflow: hidden;
    }
    .spotlight-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(
        280px circle at var(--mx, 50%) var(--my, 50%),
        rgba(37, 99, 235, 0.09),
        transparent 70%
      );
      opacity: 0;
      transition: opacity 0.25s ease;
      pointer-events: none;
    }
    .spotlight-card:hover::before {
      opacity: 1;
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
    .centres-divider {
      height: 44px;
    }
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
    .section-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
    }
    .testimonials-grid,
    .batches-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .testimonial-card,
    .batch-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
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
      animation: accordionOpen 0.25s ease-out;
    }
    @keyframes accordionOpen {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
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
      .about-bento,
      .fellowship-banner,
      .faq-container {
        grid-template-columns: 1fr;
      }
      .courses-grid,
      .testimonials-grid,
      .batches-grid,
      .impact-board,
      .feature-grid,
      .steps-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 680px) {
      .mockup-cards,
      .hero-trust-row,
      .centres-grid,
      .courses-grid,
      .testimonials-grid,
      .batches-grid,
      .impact-board,
      .feature-grid,
      .steps-grid {
        grid-template-columns: 1fr;
      }
      .courses-frame,
      .fellowship-banner,
      .location-banner {
        padding: 20px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .split-word,
      .hero-stagger,
      .mouse-wheel,
      .marquee-track {
        animation: none;
        opacity: 1;
        transform: none;
      }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);

  readonly headlineWords = [
    { text: 'Launch', gradient: false },
    { text: 'Your', gradient: false },
    { text: 'Career', gradient: false },
    { text: 'with', gradient: false },
    { text: 'Placement-Focused', gradient: true },
    { text: 'Courses', gradient: true },
    { text: '&', gradient: false },
    { text: 'Free', gradient: true },
    { text: 'Hiring', gradient: true },
    { text: 'Drives', gradient: true }
  ];

  private readonly trackLabels = [
    'Data Analytics (Gen AI)',
    'Advance Data Science',
    'AI + Digital Marketing',
    'SAP S/4HANA FICO & MM',
    'Tally + GST & Design'
  ];
  private trackTimer?: ReturnType<typeof setInterval>;

  readonly activeTrackIndex = signal(0);
  readonly activeTrack = computed(() => this.trackLabels[this.activeTrackIndex()]);
  readonly heroMouseX = signal(520);
  readonly heroMouseY = signal(240);
  readonly scrollY = signal(0);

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

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrollY.set(Math.min(window.scrollY, 900));
  }

  onHeroMouseMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    this.heroMouseX.set(event.clientX - rect.left);
    this.heroMouseY.set(event.clientY - rect.top);
  }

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

    this.trackTimer = setInterval(() => {
      this.activeTrackIndex.update((i) => (i + 1) % this.trackLabels.length);
    }, 2800);
  }

  ngOnDestroy(): void {
    if (this.trackTimer) clearInterval(this.trackTimer);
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
