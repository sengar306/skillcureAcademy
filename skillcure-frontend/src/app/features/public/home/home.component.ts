import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FREE_MASTERCLASSES, FREE_RESOURCES } from '../../../core/data/fallback-public-data';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { EnquiryFormComponent } from '../../../shared/components/enquiry-form/enquiry-form.component';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { PartnerLogoComponent } from '../../../shared/components/partner-logo/partner-logo.component';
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
    PartnerLogoComponent,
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

          <p class="hero-lead hero-stagger" style="animation-delay: 360ms">
            Master Data Analytics (Gen AI), Data Science, AI Digital Marketing, SAP S/4HANA &amp; Tally + GST with live projects in Noida &amp; Online.
          </p>

          <div class="hero-actions hero-stagger" style="animation-delay: 460ms">
            <a routerLink="/courses" class="sc-btn sc-btn--primary" appMagnetic>
              Explore Programs <span>→</span>
            </a>
            <button
              type="button"
              class="sc-btn sc-btn--accent"
              appMagnetic
              (click)="modal.open('', 'Book a Free Live Demo Class')"
            >
              Book Free Demo Class
            </button>
          </div>

          <div class="hero-trust-row hero-stagger" style="animation-delay: 540ms">
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>15+ Real Capstones</strong><small>Portfolio projects</small></div>
            </div>
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>100% Job Assistance</strong><small>45–60+ monthly drives</small></div>
            </div>
            <div class="trust-chip">
              <span class="chip-icon">✓</span>
              <div><strong>1-Year Backup Access</strong><small>Live &amp; recorded</small></div>
            </div>
          </div>
        </div>

        <!-- Right Column: Interactive Career Studio Bento -->
        <div class="hero-showcase hero-stagger" style="animation-delay: 220ms">
          <div class="hero-studio" appTilt3d [maxTilt]="4">
            <div class="studio-head">
              <span class="studio-brand">Interactive Cohort Explorer</span>
              <span class="studio-live"><span class="live-dot" aria-hidden="true"></span>NEXT COHORT JAN 2027</span>
            </div>

            <div class="studio-tracks" role="tablist" aria-label="Select career track preview">
              @for (track of heroTracks; track track.key) {
                <button
                  type="button"
                  role="tab"
                  class="track-tile"
                  [class.active]="activeHeroTrackKey() === track.key"
                  [attr.aria-selected]="activeHeroTrackKey() === track.key"
                  (click)="activeHeroTrackKey.set(track.key)"
                >
                  <span class="track-ico">{{ track.icon }}</span>
                  <div><strong>{{ track.title }}</strong><small>{{ track.sub }}</small></div>
                </button>
              }
            </div>

            <div class="studio-preview">
              <div class="preview-top">
                <div>
                  <span class="preview-label">{{ activeHeroTrack().badge }}</span>
                  <h2 class="studio-title">{{ activeHeroTrack().heading }}</h2>
                </div>
                <span class="preview-duration">{{ activeHeroTrack().duration }}</span>
              </div>
              <p class="studio-sub">{{ activeHeroTrack().outcome }}</p>
              <div class="preview-tools">
                @for (tool of activeHeroTrack().tools; track tool) {
                  <span>{{ tool }}</span>
                }
              </div>
              <div class="preview-actions">
                <a [routerLink]="['/courses', activeHeroTrack().courseSlug]" class="preview-link">
                  View Curriculum →
                </a>
                <button
                  type="button"
                  class="preview-demo-btn"
                  (click)="modal.open(activeHeroTrack().courseSlug, 'Free Demo: ' + activeHeroTrack().heading)"
                >
                  Book Free Demo
                </button>
              </div>
            </div>

            <div class="studio-metrics">
              <div><strong>1,200+</strong><span>Placed</span></div>
              <div><strong>₹12 LPA</strong><span>Top Offer</span></div>
              <div><strong>500+</strong><span>Partners</span></div>
            </div>
          </div>

          <div class="hero-mini-row">
            <a routerLink="/" fragment="masterclasses" class="mini-card sc-card">
              <span class="mini-tag">ZERO COST</span>
              <strong>Free Live Masterclasses →</strong>
              <small>Join weekend workshops with mentors</small>
            </a>
            <button
              type="button"
              class="mini-card mini-card--accent sc-card"
              (click)="modal.open('', 'Book Free Career Consultancy')"
            >
              <span class="mini-tag mini-tag--amber">SYLLABUS &amp; EMI</span>
              <strong>Book Free Callback →</strong>
              <small>1-on-1 Noida career counselling</small>
            </button>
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
                <app-partner-logo [name]="partner.name" [logoText]="partner.logoText" />
                <div class="partner-info">
                  <strong>{{ partner.logoText }}</strong>
                  <span>{{ partner.industry }}</span>
                </div>
              </div>
            }
            @for (partner of placements().partners; track 'dup-' + partner.id) {
              <div class="partner-chip sc-card" aria-hidden="true">
                <app-partner-logo [name]="partner.name" [logoText]="partner.logoText" />
                <div class="partner-info">
                  <strong>{{ partner.logoText }}</strong>
                  <span>{{ partner.industry }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 3. IMPACT CREATED (Dark Cohort Showcase — WsCube Tech Inspired) -->
    <section class="impact-section sc-section--dark" id="impact-created">
      <div class="sc-container" appScrollReveal revealStyle="zoom">
        <div class="center-head">
          <span class="sc-eyebrow-line impact-eyebrow">CAREER OUTCOMES &amp; IMPACT</span>
          <h2 class="sc-section-title impact-heading">Turning Ambition into Verified Tech Offers</h2>
          <p class="impact-sub">
            SkillCure Academy combines live cohort instruction in Sector 2, Noida &amp; Live Online with 15+ portfolio projects, mock interview panels, and 45–60+ monthly hiring drives.
          </p>
        </div>

        <div class="impact-board">
          <div class="impact-tile" appTilt3d [maxTilt]="5">
            <strong [appCountUp]="1200" suffix="+">1,200+</strong>
            <span>LEARNERS PLACED</span>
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
            <span>HIRING PARTNERS</span>
          </div>
        </div>

        <p class="impact-footnote">
          SkillCure Academy Noida · Rated <strong>4.8 ★</strong> across 164 verified Google reviews ·
          <a routerLink="/placements">View Placement Highlights →</a>
        </p>
      </div>
    </section>

    <!-- 4. ABOUT / INTRODUCTION MOSAIC -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container about-bento">
        <div class="about-copy" appScrollReveal revealStyle="left">
          <span class="sc-eyebrow-line sc-eyebrow-line--left">ABOUT SKILLCURE ACADEMY</span>
          <h2 class="sc-section-title">Built to Turn Classroom Learning into Real Offers</h2>
          <p class="about-desc">
            SkillCure Academy (Govt. of India Registered Institute) trains students, fresh graduates, and working professionals in Noida &amp; Live Online—combining practical tool labs, 15+ real business projects, presentations, and mock interviews.
          </p>
          <div class="about-highlights">
            <span>✓ Govt. Registered Institute</span>
            <span>✓ 400+ Practical Tools</span>
            <span>✓ 1-Year Backup Classes</span>
          </div>
          <div class="about-actions">
            <a routerLink="/about" class="sc-btn sc-btn--primary" appMagnetic>Meet Our Founders &amp; Mentors →</a>
            <a routerLink="/certificate" class="sc-btn sc-btn--outline">Verify Certificate</a>
          </div>
        </div>

        <div class="about-mosaic" appScrollReveal revealStyle="right" [revealDelay]="100">
          <div class="mosaic-hero" appTilt3d [maxTilt]="4">
            <div class="founder-avatars">
              <img src="/assets/mentors/richa-singh.jpg" alt="Richa Singh — Founder, SkillCure Academy" loading="lazy" />
              <img src="/assets/mentors/akhilendra-chouhan.jpg" alt="Akhilendra Chouhan — Lead Mentor, SkillCure Academy" loading="lazy" />
              <span class="mosaic-kicker">LEADERSHIP &amp; FACULTY</span>
            </div>
            <h3>Richa Singh &amp; Akhilendra Chouhan</h3>
            <p>Founder &amp; Lead Data/AI Mentor guiding learners with 7–14 years practitioner experience and daily doubt support.</p>
          </div>

          <div class="mosaic-sub">
            <div class="mosaic-stat sc-card" appTilt3d [maxTilt]="5">
              <div class="rating-row">
                <strong>4.8</strong>
                <div>
                  <span class="rating-stars" aria-label="4.8 out of 5 stars">★★★★★</span>
                  <small>164+ Google Reviews</small>
                </div>
              </div>
              <p>Praised for patient trainers, real projects &amp; mock interviews.</p>
            </div>

            <a routerLink="/contact" class="mosaic-campus" appTilt3d [maxTilt]="5">
              <span class="campus-pin">🚇 Sector 15 Metro</span>
              <strong>Noida Sec-2 &amp; Live Online</strong>
              <small>Visit campus lab or attend live from anywhere →</small>
            </a>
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
            Gain practical industry skills with 400+ tools, live mentor guidance, and access to <span class="nowrap">45–60+</span> monthly hiring drives.
          </p>
        </div>

        <div class="courses-toolbar sc-card" appScrollReveal [revealDelay]="70">
          <div class="mode-switcher" role="tablist" aria-label="Course view mode">
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'popular'"
              (click)="setCourseViewMode('popular')"
            >
              Popular ({{ popularCourseCount() }})
            </button>
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'all'"
              (click)="setCourseViewMode('all')"
            >
              All {{ allCourses().length }} Courses
            </button>
            <button
              type="button"
              class="mode-tab"
              [class.active]="courseViewMode() === 'noida'"
              (click)="setCourseViewMode('noida')"
            >
              Noida &amp; Hybrid
            </button>
          </div>

          <div class="toolbar-search">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
            </svg>
            <input
              type="search"
              [value]="courseSearch()"
              (input)="onSearchCourse($any($event.target).value)"
              placeholder="Search Python, Power BI, SAP, Gen AI..."
              aria-label="Search courses by skill, tool, or role"
            />
            @if (courseSearch()) {
              <button type="button" class="search-clear" (click)="courseSearch.set('')" aria-label="Clear search">✕</button>
            }
          </div>

          <select
            class="goal-select"
            [value]="selectedGoal()"
            (change)="onGoalSelect($any($event.target).value)"
            aria-label="Filter by target career role"
          >
            <option value="">Target Career Role: All</option>
            @for (goal of careerGoals; track goal.key) {
              <option [value]="goal.key">{{ goal.label }}</option>
            }
          </select>
        </div>

        @if (activeGoalHint(); as hint) {
          <div class="goal-banner">
            <span><strong>Recommended Path ({{ hint.label }}):</strong> {{ hint.summary }}</span>
            <button type="button" class="goal-reset" (click)="resetCourseFilters()">Reset Filter</button>
          </div>
        }

        <div class="category-pills" appScrollReveal [revealDelay]="100">
          <button
            type="button"
            class="pill"
            [class.active]="selectedCategory() === ''"
            (click)="selectCategory('')"
          >
            All Domains ({{ allCourses().length }})
          </button>
          @for (cat of categories(); track cat.slug) {
            <button
              type="button"
              class="pill"
              [class.active]="selectedCategory() === cat.slug"
              (click)="selectCategory(cat.slug)"
            >
              {{ cat.name }} ({{ categoryCount(cat.slug) }})
            </button>
          }
        </div>

        <div class="courses-frame" appScrollReveal [revealDelay]="140">
          @if (visibleCourses().length === 0) {
            <div class="courses-empty sc-card">
              <h3>No courses matched “{{ courseSearch() }}”</h3>
              <p>Try searching another skill like SQL, SAP, Excel, or speak directly with our Noida career advisor.</p>
              <div class="empty-btns">
                <button type="button" class="sc-btn sc-btn--primary" (click)="resetCourseFilters()">Show All Programs</button>
                <button type="button" class="sc-btn sc-btn--outline" (click)="modal.open()">Ask a Counsellor</button>
              </div>
            </div>
          } @else {
            <div class="courses-grid">
              @for (course of visibleCourses(); track course.slug) {
                <app-course-card [course]="course" />
              }
            </div>
          }

          <div class="frame-footer">
            <a routerLink="/courses" class="sc-btn sc-btn--outline" appMagnetic>
              Search &amp; Compare All {{ allCourses().length }} Programs →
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

    <!-- 6B. FREE LIVE MASTERCLASSES & BOOTCAMPS (WsCube Tech Style) -->
    <section class="sc-section sc-section--dark" id="masterclasses">
      <div class="sc-container">
        <div class="section-header-row" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left impact-eyebrow">FREE LIVE MASTERCLASSES</span>
            <h2 class="sc-section-title impact-heading">Learn Live from Industry Mentors Before You Enroll</h2>
            <p class="impact-sub impact-sub--left">
              Join an interactive weekend workshop or live demo session in Data Analytics, SQL Interviews, AI Marketing, or SAP S/4HANA at zero cost.
            </p>
          </div>
          <button type="button" class="sc-btn sc-btn--accent" appMagnetic (click)="modal.open('', 'Book a Free Masterclass Seat')">
            Book Free Seat →
          </button>
        </div>

        <div class="masterclass-grid">
          @for (mc of masterclasses; track mc.id; let idx = $index) {
            <article class="mc-card" appScrollReveal [revealDelay]="idx * 70" appTilt3d [maxTilt]="4">
              <div class="mc-top">
                <span class="mc-tag">{{ mc.tag }}</span>
                <span class="mc-seats">{{ mc.seatsLeft }} seats left</span>
              </div>
              <h3>{{ mc.title }}</h3>
              <p class="mc-mentor">By {{ mc.mentor }}</p>
              <div class="mc-meta">
                <span>🗓 {{ mc.schedule }}</span>
                <span>📍 {{ mc.mode }}</span>
              </div>
              <button
                type="button"
                class="sc-btn sc-btn--accent mc-btn"
                (click)="modal.open(mc.courseSlug, 'Register Free: ' + mc.title)"
              >
                Register Free →
              </button>
            </article>
          }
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
          <div class="feature-card feature-card--blue spotlight-card sc-card" appScrollReveal [revealDelay]="40" appTilt3d [maxTilt]="5">
            <div class="feature-icon" aria-hidden="true">🛠️</div>
            <h3>Practical Real-Time Projects</h3>
            <p>Build 15+ real-world datasets, dashboards, and campaigns across 400+ tools instead of passive theory slides.</p>
          </div>
          <div class="feature-card feature-card--amber spotlight-card sc-card" appScrollReveal [revealDelay]="100" appTilt3d [maxTilt]="5">
            <div class="feature-icon feature-icon--amber" aria-hidden="true">👨🏫</div>
            <h3>Industry Mentors (7–14 Yrs)</h3>
            <p>Personalized mentorship and small-group feedback from enrolment through your final job offer.</p>
          </div>
          <div class="feature-card feature-card--teal spotlight-card sc-card" appScrollReveal [revealDelay]="160" appTilt3d [maxTilt]="5">
            <div class="feature-icon feature-icon--teal" aria-hidden="true">🎥</div>
            <h3>1-Year Unlimited Backup</h3>
            <p>Revisit recorded sessions and join unlimited backup classes so working pros and students never miss out.</p>
          </div>
          <div class="feature-card feature-card--navy spotlight-card sc-card" appScrollReveal [revealDelay]="220" appTilt3d [maxTilt]="5">
            <div class="feature-icon feature-icon--navy" aria-hidden="true">🎯</div>
            <h3>100% Job Assistance</h3>
            <p>ATS resume workshops, presentation clinics, regular mock interviews, and 45–60+ monthly hiring drives.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 8. INSTRUCTORS & MENTORS -->
    <section class="sc-section mentors-section" id="mentors">
      <div class="sc-container" appScrollReveal>
        <div class="center-head">
          <span class="sc-eyebrow-line">INSTRUCTORS &amp; MENTORS</span>
          <h2 class="sc-section-title mentors-title">
            You'll be Guided by <span class="mentors-accent">Industry Experts</span>
          </h2>
        </div>

        <div class="mentors-carousel">
          <button
            type="button"
            class="mentor-nav mentor-nav--prev"
            (click)="prevMentors()"
            aria-label="Previous mentors"
          >
            ‹
          </button>

          <div class="mentors-grid">
            @for (mentor of visibleMentors(); track mentor.name) {
              <article class="mentor-card">
                <div class="mentor-photo-box">
                  <svg class="mentor-strokes" viewBox="0 0 260 260" fill="none" aria-hidden="true">
                    <path d="M-10 185C55 150 115 110 230 95" stroke="#dbeafe" stroke-width="22" stroke-linecap="round"/>
                    <path d="M15 235C85 190 155 160 265 140" stroke="#e0ecff" stroke-width="18" stroke-linecap="round"/>
                  </svg>
                  <span class="mentor-exp-pill">{{ mentor.experience }}</span>
                  <img [src]="mentor.image" [alt]="mentor.name" loading="lazy" />
                </div>

                <div class="mentor-meta">
                  <div class="mentor-name-row">
                    <h3>{{ mentor.name }}</h3>
                    <a
                      [href]="mentor.linkedinUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="linkedin-badge"
                      [attr.aria-label]="mentor.name + ' LinkedIn profile'"
                    >
                      in
                    </a>
                  </div>
                  <p class="mentor-role">
                    {{ mentor.role }} <strong [style.color]="mentor.companyColor">{{ mentor.company }}</strong>
                  </p>
                </div>
              </article>
            }
          </div>

          <button
            type="button"
            class="mentor-nav mentor-nav--next"
            (click)="nextMentors()"
            aria-label="Next mentors"
          >
            ›
          </button>
        </div>
      </div>
    </section>

    <!-- 9. HOW IT WORKS + EXPLORE OUR CENTRES -->
    <section class="sc-section" id="how-it-works">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">OUR PROCESS</span>
          <h2 class="sc-section-title">How SkillCure Takes You from Beginner to Job-Ready</h2>
          <p class="sc-section-subtitle centered-sub">Click any stage below to preview deliverables, mentor feedback, and job prep outcomes.</p>
        </div>

        <div class="steps-grid">
          @for (step of journeySteps; track step.num) {
            <button
              type="button"
              class="step-card sc-card"
              [class.active]="activeStepNum() === step.num"
              (click)="activeStepNum.set(step.num)"
            >
              <span class="step-num">Step {{ step.num }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.shortDesc }}</p>
            </button>
          }
        </div>

        <div class="step-detail sc-card">
          <div>
            <span class="detail-badge">STAGE {{ activeJourneyStep().num }} SPOTLIGHT</span>
            <h3>{{ activeJourneyStep().title }} — {{ activeJourneyStep().deliverable }}</h3>
            <p>{{ activeJourneyStep().detail }}</p>
          </div>
          <button
            type="button"
            class="sc-btn sc-btn--primary"
            (click)="modal.open('', 'Start Step ' + activeJourneyStep().num + ': ' + activeJourneyStep().title)"
          >
            {{ activeJourneyStep().cta }} →
          </button>
        </div>

        <div class="centres-divider" id="explore-centres"></div>

        <div class="center-head centres-head" appScrollReveal>
          <span class="sc-eyebrow-line">LEARNING MODES &amp; CAMPUS</span>
          <h2 class="sc-section-title">Choose Offline Labs in Noida or Live Online Cohorts</h2>
        </div>

        <div class="centres-grid">
          <div class="centre-card centre-card--campus" appScrollReveal revealStyle="left" [revealDelay]="60">
            <div class="centre-top">
              <span class="centre-pill centre-pill--amber">🏛️ Flagship Offline Campus</span>
              <span class="centre-kicker">BLUE LINE METRO</span>
            </div>
            <h3>SkillCure Academy — Sector 2, Noida</h3>
            <div class="centre-highlight">
              <strong>🚇 Below Sector 15 Metro Station</strong>
              <span>A-78, A Block, Sector 2, Noida, UP 201301</span>
            </div>
            <ul class="centre-list">
              <li><span class="check-dot check-dot--amber" aria-hidden="true">✓</span>Direct 1-minute walk from Sector 15 Metro Station</li>
              <li><span class="check-dot check-dot--amber" aria-hidden="true">✓</span>Hands-on classroom labs for Data, SAP ERP, Tally &amp; Design</li>
              <li><span class="check-dot check-dot--amber" aria-hidden="true">✓</span>In-person doubt clearing, presentations &amp; mock interviews</li>
            </ul>
            <div class="centre-actions">
              <button type="button" class="sc-btn sc-btn--accent" appMagnetic (click)="modal.open('', 'Book a Noida Campus Visit')">
                Book Campus Visit →
              </button>
              <a
                href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn centre-glass-btn"
              >
                Directions ↗
              </a>
            </div>
          </div>

          <div class="centre-card centre-card--online sc-card" appScrollReveal revealStyle="right" [revealDelay]="140">
            <div class="centre-top">
              <span class="centre-pill centre-pill--teal">🌐 Live Interactive Online</span>
              <span class="centre-kicker centre-kicker--teal">PAN-INDIA COHORTS</span>
            </div>
            <h3>Hybrid &amp; Live Online Cohorts</h3>
            <div class="centre-highlight centre-highlight--light">
              <strong>🎥 Flexible Live + Recorded Access</strong>
              <span>Real-time mentor-led cohorts from anywhere in India</span>
            </div>
            <ul class="centre-list">
              <li><span class="check-dot check-dot--teal" aria-hidden="true">✓</span>1-year course access with full HD session recordings</li>
              <li><span class="check-dot check-dot--teal" aria-hidden="true">✓</span>Unlimited live backup classes if you miss a session</li>
              <li><span class="check-dot check-dot--teal" aria-hidden="true">✓</span>Same 15+ capstones, mock panels &amp; monthly hiring drives</li>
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
            <article
              class="batch-card sc-card"
              [class.batch-card--featured]="idx === 0"
              appScrollReveal
              [revealDelay]="idx * 80"
              appTilt3d
              [maxTilt]="3"
            >
              <div class="batch-head">
                <div class="cal-tile" aria-hidden="true">
                  <span class="cal-month">{{ batch.startDate | date:'MMM' }}</span>
                  <strong class="cal-day">{{ batch.startDate | date:'dd' }}</strong>
                </div>
                <div class="batch-head-info">
                  <div class="batch-tags">
                    <span class="sc-badge">{{ batch.deliveryMode }}</span>
                    <span class="batch-code">{{ batch.batchCode }}</span>
                  </div>
                  <h3>{{ batch.courseTitle }}</h3>
                </div>
              </div>

              <div class="seat-meter">
                <div class="seat-row">
                  <span>{{ batch.seatsRemaining }} of {{ batch.capacity }} seats left</span>
                  <span class="seat-status" [class.seat-status--urgent]="batch.seatsRemaining <= 12">
                    ● {{ batch.seatsRemaining <= 12 ? 'Filling Fast' : 'Open' }}
                  </span>
                </div>
                <div class="seat-track" aria-hidden="true">
                  <div class="seat-fill" [style.width.%]="seatFillPercent(batch)"></div>
                </div>
              </div>

              <ul class="batch-meta-list">
                <li><strong>🕒 Schedule:</strong> {{ batch.scheduleText }}</li>
                <li><strong>📍 Campus:</strong> {{ batch.centreName }}</li>
                <li><strong>👨🏫 Mentor:</strong> {{ batch.trainerName || 'SkillCure Lead Faculty' }}</li>
              </ul>

              <div class="shift-picker">
                <span class="shift-label">Select Preferred Shift</span>
                <div class="shift-pills">
                  @for (shift of shiftOptions; track shift) {
                    <button
                      type="button"
                      [class.active]="getBatchShift(batch.batchCode) === shift"
                      (click)="setBatchShift(batch.batchCode, shift)"
                    >
                      {{ shift }}
                    </button>
                  }
                </div>
              </div>

              <div class="batch-actions">
                <a [routerLink]="['/courses', batch.courseSlug]" class="sc-btn sc-btn--outline batch-act-btn">
                  Syllabus
                </a>
                <button
                  type="button"
                  class="sc-btn batch-act-btn"
                  [class.sc-btn--accent]="idx === 0"
                  [class.sc-btn--primary]="idx !== 0"
                  (click)="modal.open(batch.courseSlug, 'Reserve ' + getBatchShift(batch.batchCode) + ' Seat: ' + batch.courseTitle)"
                >
                  Reserve Seat →
                </button>
              </div>
            </article>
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
          <div class="faq-filters">
            @for (cat of faqCategories; track cat.key) {
              <button
                type="button"
                class="pill"
                [class.active]="selectedFaqCategory() === cat.key"
                (click)="selectedFaqCategory.set(cat.key)"
              >
                {{ cat.label }}
              </button>
            }
          </div>
          @for (faq of filteredFaqs(); track faq.id) {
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

    <!-- 11B. FREE CAREER ROADMAPS & RESOURCES -->
    <section class="sc-section" id="free-resources">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">FREE CAREER RESOURCES</span>
          <h2 class="sc-section-title">Curated Roadmaps, Interview Packs &amp; Cheat Sheets</h2>
          <p class="sc-section-subtitle centered-sub">
            Structured career guides built by our Noida faculty to help freshers and working professionals prepare faster.
          </p>
        </div>

        <div class="resources-grid">
          @for (res of resources; track res.id; let idx = $index) {
            <article class="resource-card sc-card" appScrollReveal [revealDelay]="idx * 65" appTilt3d [maxTilt]="4">
              <span class="res-badge">{{ res.badge }}</span>
              <h3>{{ res.title }}</h3>
              <p>{{ res.description }}</p>
              <a [routerLink]="['/courses', res.courseSlug]" class="res-link">
                Explore Track &amp; Syllabus →
              </a>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 12. CONSULTANCY & NOIDA CAMPUS CTA -->
    <section class="sc-section">
      <div class="sc-container consult-split sc-card" appScrollReveal revealStyle="zoom">
        <div class="consult-info">
          <span class="sc-eyebrow-line sc-eyebrow-line--left">FREE CAREER COUNSELLING &amp; CAMPUS</span>
          <h2>Ready to Launch Your Career with SkillCure Academy?</h2>
          <p>
            Visit our Sector 2, Noida centre below Sector 15 Metro Station or book a free 1-on-1 career consultancy call for syllabus, batch timings, and EMI options.
          </p>
          <div class="location-meta">
            <span><strong>Address:</strong> A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301</span>
            <span><strong>Phone / Email:</strong> +91 85953 85355 · Skillcureacademy&#64;gmail.com</span>
          </div>
          <div class="location-actions">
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
        <div class="consult-form-box" id="counselling-form">
          <h3>Book Free Career Consultancy</h3>
          <p>Get syllabus, batch timings &amp; fee details from our Noida team.</p>
          <app-enquiry-form formId="home-footer" sourceCode="WEBSITE_GENERAL" submitLabel="Request Free Callback →" />
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* 40% reduced border-radius on Home page cards & buttons */
    :host {
      --sc-radius: 10px;
    }
    :host ::ng-deep .sc-btn { border-radius: 7px; }
    :host ::ng-deep .sc-impact-tile,
    :host ::ng-deep .mentor-photo-box { border-radius: 10px; }
    :host ::ng-deep .prog-card { border-radius: 11px; }
    :host ::ng-deep .prog-card .prog-btn,
    :host ::ng-deep .prog-card .outcomes-panel,
    :host ::ng-deep .prog-card .prog-metrics { border-radius: 7px; }
    :host ::ng-deep .prog-card .tab-switch button,
    :host ::ng-deep .prog-card .compare-btn,
    :host ::ng-deep .prog-card .demo-pill { border-radius: 5px; }
    :host ::ng-deep .pill { border-radius: 12px; }

    /* HERO + SPOTLIGHT + SPLIT-TEXT */
    .hero-section {
      position: relative;
      overflow: hidden;
      padding: 58px 0 64px;
      border-bottom: 1px solid var(--sc-border);
    }
    .hero-spotlight {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(
        520px circle at var(--hx, 65%) var(--hy, 35%),
        rgba(37, 99, 235, 0.1),
        rgba(124, 58, 237, 0.04) 40%,
        transparent 72%
      );
      transition: background 0.12s linear;
    }
    .hero-orb {
      position: absolute;
      border-radius: 999px;
      filter: blur(76px);
      opacity: 0.42;
      pointer-events: none;
      will-change: transform;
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
      background: #fde68a;
      bottom: -120px;
      left: -80px;
    }
    .hero-stagger {
      opacity: 0;
      animation: heroFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes heroFadeUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .split-headline {
      font-size: clamp(2.15rem, 3.85vw, 3.25rem);
      font-weight: 800;
      margin-bottom: 18px;
      line-height: 1.14;
      letter-spacing: -0.025em;
    }
    .split-word {
      display: inline-block;
      opacity: 0;
      transform: translateY(18px);
      animation: wordReveal 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes wordReveal {
      to { opacity: 1; transform: translateY(0); }
    }
    .hero-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1.02fr 0.98fr;
      gap: 48px;
      align-items: center;
    }
    .trust-pill {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.92);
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
      line-height: 1.65;
      color: var(--sc-slate-600);
      margin: 0 0 28px;
      max-width: 520px;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 32px;
    }
    .hero-trust-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      padding-top: 22px;
      border-top: 1px solid var(--sc-border);
    }
    .trust-chip {
      display: flex;
      align-items: flex-start;
      gap: 9px;
    }
    .chip-icon {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      font-weight: 800;
      font-size: 0.74rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .trust-chip strong {
      display: block;
      font-size: 0.86rem;
    }
    .trust-chip small {
      color: var(--sc-slate-500);
      font-size: 0.75rem;
    }

    /* CREATIVE HERO STUDIO SHOWCASE */
    .hero-showcase {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .hero-studio {
      background: linear-gradient(145deg, #071738 0%, #0a2463 62%, #13398c 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 13px;
      padding: 26px;
      color: #fff;
      box-shadow: 0 28px 58px -18px rgba(7, 23, 56, 0.45);
    }
    .studio-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .studio-brand {
      font-size: 0.76rem;
      font-weight: 700;
      color: #93c5fd;
      letter-spacing: 0.04em;
    }
    .studio-live {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #86efac;
      background: rgba(34, 197, 94, 0.14);
      padding: 4px 10px;
      border-radius: 999px;
    }
    .live-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: #4ade80;
    }
    .studio-title {
      font-size: 1.45rem;
      font-weight: 800;
      color: #fff;
      line-height: 1.25;
      margin-bottom: 6px;
    }
    .studio-sub {
      margin: 0 0 18px;
      font-size: 0.88rem;
      color: #cbd5e1;
    }
    .studio-tracks {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 18px;
    }
    .track-tile {
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 11px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #fff;
      transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
    }
    .track-tile:hover,
    .track-tile.active {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.16);
      border-color: #fbbf24;
    }
    .studio-preview {
      padding: 14px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.14);
      margin-bottom: 16px;
    }
    .preview-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      margin-bottom: 6px;
    }
    .preview-label {
      display: block;
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
    }
    .preview-duration {
      font-size: 0.72rem;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.14);
      padding: 3px 9px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .preview-tools {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin: 10px 0 12px;
    }
    .preview-tools span {
      font-size: 0.7rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(147, 197, 253, 0.14);
      color: #dbeafe;
    }
    .preview-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .preview-link {
      font-size: 0.78rem;
      font-weight: 700;
      color: #93c5fd;
    }
    .preview-demo-btn {
      border: none;
      background: #f59e0b;
      color: #071738;
      font-family: inherit;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 5px;
      cursor: pointer;
    }
    .track-ico {
      font-size: 1.15rem;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.1);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .track-tile strong {
      display: block;
      font-size: 0.84rem;
      line-height: 1.2;
    }
    .track-tile small {
      font-size: 0.72rem;
      color: #cbd5e1;
    }
    .studio-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      padding-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      text-align: center;
    }
    .studio-metrics strong {
      display: block;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.22rem;
      color: #fbbf24;
    }
    .studio-metrics span {
      font-size: 0.74rem;
      color: #cbd5e1;
      font-weight: 600;
    }
    .hero-mini-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .mini-card {
      padding: 16px 18px;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .mini-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--sc-shadow-md);
    }
    .mini-card--accent {
      background: linear-gradient(135deg, #fffbeb 0%, #ffffff 100%);
      border-color: #fde68a;
    }
    .mini-tag {
      align-self: flex-start;
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      margin-bottom: 2px;
    }
    .mini-tag--amber {
      background: #fef3c7;
      color: #b45309;
    }
    .mini-card strong {
      font-size: 0.92rem;
      color: var(--sc-navy);
    }
    .mini-card small {
      font-size: 0.76rem;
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
      min-width: 235px;
      padding: 13px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .partner-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      text-align: left;
    }
    .partner-chip strong {
      font-size: 0.84rem;
      letter-spacing: 0.04em;
      color: var(--sc-deep-blue);
    }
    .partner-chip span {
      font-size: 0.72rem;
      color: var(--sc-slate-500);
    }



    /* MASTERCLASSES & RESOURCES */
    .masterclass-grid,
    .resources-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-top: 24px;
    }
    .mc-card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 10px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 0.22s ease, border-color 0.22s ease;
    }
    .mc-card:hover {
      transform: translateY(-4px);
      border-color: rgba(251, 191, 36, 0.55);
    }
    .mc-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .mc-tag {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(37, 99, 235, 0.35);
      color: #bfdbfe;
    }
    .mc-seats {
      font-size: 0.72rem;
      font-weight: 700;
      color: #34d399;
    }
    .mc-card h3 {
      font-size: 1rem;
      color: #fff;
      line-height: 1.38;
      flex: 1;
    }
    .mc-mentor {
      margin: 0;
      font-size: 0.82rem;
      color: #cbd5e1;
    }
    .mc-meta {
      display: grid;
      gap: 4px;
      font-size: 0.78rem;
      color: #94a3b8;
    }
    .mc-btn {
      width: 100%;
      margin-top: 6px;
      padding: 10px 14px;
      font-size: 0.86rem;
    }
    .resource-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .resource-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .res-badge {
      align-self: flex-start;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--sc-accent-soft);
      color: var(--sc-accent-dark);
      border: 1px solid #fde68a;
    }
    .resource-card h3 {
      font-size: 1.04rem;
      color: var(--sc-navy);
    }
    .resource-card p {
      margin: 0;
      font-size: 0.88rem;
      color: var(--sc-slate-600);
      flex: 1;
    }
    .res-link {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--sc-primary);
    }
    .res-link:hover { text-decoration: underline; }

    /* ABOUT MOSAIC */
    .about-bento {
      display: grid;
      grid-template-columns: 1fr 1.05fr;
      gap: 44px;
      align-items: center;
    }
    .about-desc {
      margin: 0 0 18px;
      color: var(--sc-slate-600);
      font-size: 1.02rem;
      line-height: 1.65;
    }
    .about-highlights {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 16px;
      margin-bottom: 24px;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--sc-navy);
    }
    .about-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .about-mosaic {
      display: grid;
      gap: 16px;
    }
    .mosaic-hero {
      background: linear-gradient(135deg, #071738 0%, #0a2463 65%, #1d4ed8 100%);
      border-radius: 12px;
      padding: 24px;
      color: #fff;
      box-shadow: 0 22px 44px -18px rgba(7, 23, 56, 0.42);
    }
    .founder-avatars {
      display: flex;
      align-items: center;
      margin-bottom: 14px;
    }
    .founder-avatars img {
      width: 52px;
      height: 52px;
      border-radius: 999px;
      object-fit: cover;
      object-position: center top;
      border: 2.5px solid #fbbf24;
      background: #0f172a;
    }
    .founder-avatars img + img {
      margin-left: -14px;
    }
    .mosaic-kicker {
      margin-left: auto;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      padding: 4px 10px;
      border-radius: 999px;
    }
    .mosaic-hero h3 {
      color: #fff;
      font-size: 1.2rem;
      margin-bottom: 6px;
    }
    .mosaic-hero p {
      margin: 0;
      font-size: 0.88rem;
      color: #cbd5e1;
      line-height: 1.5;
    }
    .mosaic-sub {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .mosaic-stat,
    .mosaic-campus {
      padding: 18px 20px;
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .rating-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .rating-row strong {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.9rem;
      font-weight: 800;
      color: var(--sc-navy);
      line-height: 1;
    }
    .rating-stars {
      display: block;
      color: #f59e0b;
      font-size: 0.86rem;
      line-height: 1.1;
    }
    .rating-row small {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--sc-slate-600);
    }
    .mosaic-stat p {
      margin: 0;
      font-size: 0.82rem;
      color: var(--sc-slate-600);
    }
    .mosaic-campus {
      background: linear-gradient(135deg, #1d4ed8 0%, #0a2463 100%);
      color: #fff;
      justify-content: center;
      box-shadow: 0 16px 32px -14px rgba(29, 78, 216, 0.45);
      transition: transform 0.2s ease;
    }
    .mosaic-campus:hover {
      transform: translateY(-3px);
    }
    .campus-pin {
      align-self: flex-start;
      font-size: 0.7rem;
      font-weight: 800;
      background: rgba(255, 255, 255, 0.16);
      padding: 3px 9px;
      border-radius: 999px;
    }
    .mosaic-campus strong {
      font-size: 1rem;
      line-height: 1.25;
    }
    .mosaic-campus small {
      font-size: 0.78rem;
      color: #dbeafe;
    }

    /* COURSES SHOWCASE & INTERACTIVE DISCOVERY */
    .courses-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 14px;
      box-shadow: var(--sc-shadow-md);
    }
    .mode-switcher {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
      background: #f8fafc;
      padding: 4px;
      border-radius: 7px;
    }
    .mode-tab {
      border: none;
      background: transparent;
      padding: 8px 14px;
      border-radius: 5px;
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--sc-slate-600);
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .mode-tab.active {
      background: #fff;
      color: var(--sc-primary);
      box-shadow: var(--sc-shadow-sm);
    }
    .toolbar-search {
      flex: 1;
      min-width: 220px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid var(--sc-border);
      background: #f8fafc;
      color: var(--sc-slate-500);
    }
    .toolbar-search:focus-within {
      background: #fff;
      border-color: var(--sc-primary);
      box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);
    }
    .toolbar-search input {
      width: 100%;
      border: none;
      background: transparent;
      outline: none;
      font-family: inherit;
      font-size: 0.86rem;
      color: var(--sc-navy);
    }
    .search-clear {
      border: none;
      background: #e2e8f0;
      color: var(--sc-slate-700);
      width: 20px;
      height: 20px;
      border-radius: 999px;
      font-size: 0.7rem;
      cursor: pointer;
    }
    .goal-select {
      border: 1px solid #fde68a;
      background: #fffbeb;
      color: #92400e;
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 8px 12px;
      border-radius: 6px;
      cursor: pointer;
    }
    .goal-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 16px;
      border-radius: 7px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      font-size: 0.84rem;
      color: var(--sc-navy);
      margin-bottom: 14px;
    }
    .goal-reset {
      border: none;
      background: transparent;
      color: var(--sc-primary);
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }
    .category-pills {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 22px;
    }
    .courses-frame {
      padding: 6px 0 0;
    }
    .courses-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 22px;
    }
    .courses-empty {
      padding: 40px 24px;
      text-align: center;
    }
    .courses-empty p {
      margin: 8px 0 18px;
      color: var(--sc-slate-600);
    }
    .empty-btns {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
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
      border-radius: 13px;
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
      border-radius: 7px;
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
      border-radius: 11px;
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

    /* PROCESS, CENTRES, BATCHES, TESTIMONIALS, FAQ */
    .feature-grid,
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .feature-card,
    .step-card {
      padding: 24px;
      border-top: 3px solid transparent;
    }
    .feature-card--blue { border-top-color: #2563eb; }
    .feature-card--amber { border-top-color: #f59e0b; }
    .feature-card--teal { border-top-color: #0d9488; }
    .feature-card--navy { border-top-color: #0a2463; }
    .feature-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--sc-primary-soft);
      font-size: 1.2rem;
      display: grid;
      place-items: center;
      margin-bottom: 14px;
    }
    .feature-icon--amber { background: #fef3c7; }
    .feature-icon--teal { background: #ccfbf1; }
    .feature-icon--navy { background: #e2e8f0; }
    .step-card {
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      border-top-color: #dbeafe;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .step-card:hover,
    .step-card.active {
      transform: translateY(-4px);
      border-top-color: #f59e0b;
      box-shadow: var(--sc-shadow-md);
    }
    .step-detail {
      margin-top: 18px;
      padding: 20px 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .detail-badge {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
    }
    .step-detail h3 { font-size: 1.08rem; margin: 3px 0 4px; }
    .step-detail p { margin: 0; font-size: 0.88rem; color: var(--sc-slate-600); max-width: 680px; }
    .step-num {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #fff;
      background: var(--sc-primary);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 12px;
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
      height: 52px;
    }
    .centres-head {
      margin-bottom: 14px;
    }
    .centres-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .centre-card {
      padding: 30px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }
    .centre-card--campus {
      background: linear-gradient(145deg, #071738 0%, #0a2463 65%, #163b8c 100%);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 24px 48px -18px rgba(7, 23, 56, 0.42);
    }
    .centre-card--campus h3 {
      color: #fff;
      font-size: 1.32rem;
    }
    .centre-card--online {
      background: linear-gradient(145deg, #ffffff 0%, #f0fdfa 100%);
      border-top: 4px solid #0d9488;
    }
    .centre-card--online h3 {
      font-size: 1.32rem;
    }
    .centre-top {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .centre-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 999px;
    }
    .centre-pill--amber {
      background: rgba(251, 191, 36, 0.16);
      color: #fbbf24;
      border: 1px solid rgba(251, 191, 36, 0.3);
    }
    .centre-pill--teal {
      background: #ccfbf1;
      color: #0f766e;
    }
    .centre-kicker {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #93c5fd;
    }
    .centre-kicker--teal {
      color: #0f766e;
    }
    .centre-highlight {
      width: 100%;
      padding: 12px 14px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .centre-highlight strong {
      font-size: 0.88rem;
      color: #fff;
    }
    .centre-highlight span {
      font-size: 0.8rem;
      color: #cbd5e1;
    }
    .centre-highlight--light {
      background: #ffffff;
      border-color: #ccfbf1;
    }
    .centre-highlight--light strong {
      color: var(--sc-navy);
    }
    .centre-highlight--light span {
      color: var(--sc-slate-600);
    }
    .centre-list {
      width: 100%;
      list-style: none;
      padding: 0;
      margin: 2px 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 0.9rem;
      flex: 1;
    }
    .centre-card--campus .centre-list {
      color: #e2e8f0;
    }
    .centre-card--online .centre-list {
      color: var(--sc-slate-700);
    }
    .centre-list li {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .check-dot {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      font-size: 0.72rem;
      font-weight: 800;
      flex-shrink: 0;
    }
    .check-dot--amber {
      background: rgba(251, 191, 36, 0.2);
      color: #fbbf24;
    }
    .check-dot--teal {
      background: #ccfbf1;
      color: #0f766e;
    }
    .centre-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 6px;
    }
    .centre-glass-btn {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border-color: rgba(255, 255, 255, 0.25);
    }
    .centre-glass-btn:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .testimonial-card {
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
    .faq-container {
      display: grid;
      grid-template-columns: 0.9fr 1.1fr;
      gap: 36px;
      align-items: start;
    }
    .consult-split {
      padding: 36px;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: 36px;
      align-items: center;
      background: linear-gradient(135deg, #ffffff 0%, #f0f6ff 100%);
    }
    .consult-info h2 {
      font-size: clamp(1.5rem, 2.4vw, 1.95rem);
      margin-bottom: 10px;
    }
    .consult-info p {
      margin: 0 0 16px;
      color: var(--sc-slate-600);
    }
    .location-meta {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.9rem;
      color: var(--sc-slate-700);
      margin-bottom: 18px;
    }
    .location-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .consult-form-box {
      background: #fff;
      border: 1px solid var(--sc-border);
      border-radius: 10px;
      padding: 22px 24px;
      box-shadow: var(--sc-shadow-md);
    }
    .consult-form-box h3 {
      font-size: 1.15rem;
      margin-bottom: 4px;
    }
    .consult-form-box > p {
      margin: 0 0 14px;
      font-size: 0.85rem;
      color: var(--sc-slate-600);
    }

    @media (max-width: 1080px) {
      .hero-grid,
      .about-bento,
      .fellowship-banner,
      .faq-container,
      .consult-split {
        grid-template-columns: 1fr;
      }
      .courses-grid,
      .mentors-grid,
      .testimonials-grid,
      .impact-board,
      .feature-grid,
      .steps-grid,
      .masterclass-grid,
      .resources-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .mentor-nav--prev { left: 6px; }
      .mentor-nav--next { right: 6px; }
    }
    @media (max-width: 680px) {
      .mosaic-sub,
      .studio-tracks,
      .hero-mini-row,
      .hero-trust-row,
      .centres-grid,
      .courses-grid,
      .mentors-grid,
      .testimonials-grid,
      .impact-board,
      .feature-grid,
      .steps-grid,
      .masterclass-grid,
      .resources-grid {
        grid-template-columns: 1fr;
      }
      .courses-frame,
      .fellowship-banner,
      .consult-split {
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
    { text: 'Become', gradient: false },
    { text: 'Job-Ready', gradient: false },
    { text: 'with', gradient: false },
    { text: 'Live', gradient: true },
    { text: 'Cohort', gradient: true },
    { text: 'Training', gradient: true },
    { text: '&', gradient: false },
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
  readonly activeHeroTrackKey = signal<'data' | 'sap' | 'marketing' | 'cloud'>('data');
  readonly activeStepNum = signal('01');
  readonly selectedFaqCategory = signal('ALL');
  readonly heroMouseX = signal(520);

  readonly heroTracks = [
    {
      key: 'data' as const,
      icon: '📊',
      title: 'Data & Gen AI',
      sub: 'Analytics · Data Science',
      badge: 'MOST POPULAR COHORT',
      heading: 'Data Analytics (with Gen AI)',
      duration: '4 Months',
      outcome: '15+ real datasets, Excel, SQL, Power BI, Python & Paid Internship track.',
      tools: ['Excel', 'SQL', 'Power BI', 'Python', 'Gen AI'],
      courseSlug: 'data-analytics'
    },
    {
      key: 'sap' as const,
      icon: '⚙️',
      title: 'SAP & Finance',
      sub: 'S/4HANA FICO · MM · Tally',
      badge: 'ENTERPRISE ERP TRACK',
      heading: "SAP's S/4HANA FICO (ERP)",
      duration: '3.5 Months',
      outcome: 'Master Enterprise Structure, GL, AP/AR, Asset Accounting & Controlling.',
      tools: ['SAP FI', 'Controlling (CO)', 'AP & AR', 'Tally + GST'],
      courseSlug: 'sap-fico'
    },
    {
      key: 'marketing' as const,
      icon: '🚀',
      title: 'AI Marketing & Design',
      sub: 'Growth · UI/UX · Video',
      badge: '400+ AI GROWTH TOOLS',
      heading: 'AI + Digital Marketing',
      duration: '4 Months',
      outcome: 'Run real SEO, Google PPC & Meta Ads campaigns with AI automation tools.',
      tools: ['SEO & ORM', 'Google Ads', 'Meta Ads', 'AI Tools'],
      courseSlug: 'digital-marketing'
    },
    {
      key: 'cloud' as const,
      icon: '☁️',
      title: 'Cloud & Career',
      sub: 'AWS · Comm & Interviews',
      badge: 'CLOUD ARCHITECTURE',
      heading: 'AWS Cloud Engineering',
      duration: '3.5 Months',
      outcome: 'Build and deploy resilient workloads across EC2, VPC, IAM, S3 & RDS.',
      tools: ['AWS EC2', 'VPC & IAM', 'S3 & RDS', 'Deployments'],
      courseSlug: 'aws'
    }
  ];

  readonly activeHeroTrack = computed(
    () => this.heroTracks.find((t) => t.key === this.activeHeroTrackKey()) ?? this.heroTracks[0]
  );

  readonly journeySteps = [
    {
      num: '01',
      title: 'Free Career Counselling',
      shortDesc: 'Match your background and goal to the right cohort track.',
      deliverable: 'Personalized Roadmap & Batch Match',
      detail: 'Speak 1-on-1 with our Noida advisor, audit a live demo class, and lock morning/weekend/online schedules with 0% EMI options.',
      cta: 'Book Free Counselling'
    },
    {
      num: '02',
      title: 'Live + Practical Labs',
      shortDesc: 'Master 400+ tools daily with unlimited backup support.',
      deliverable: 'Daily Hands-On Tool Labs + 1-Yr Backup',
      detail: 'Practice live in Noida Sector 2 labs or interactive Zoom cohorts with full HD recordings and unlimited repeat backup classes.',
      cta: 'Attend Free Demo Lab'
    },
    {
      num: '03',
      title: 'Projects & Presentations',
      shortDesc: 'Build 15+ capstones and present solutions to mentors.',
      deliverable: 'GitHub/Dashboard Portfolio & Stage Practice',
      detail: 'Work on real corporate datasets and campaigns, defend insights in live presentations, and refine communication clarity.',
      cta: 'See Student Projects'
    },
    {
      num: '04',
      title: 'Mock Panels & Drives',
      shortDesc: 'Crack technical & HR rounds across 45–60+ monthly drives.',
      deliverable: 'ATS Resume + 1-Year Placement Assistance',
      detail: 'Clear SQL/technical/HR mock interview drills with mentor scorecards and apply directly to NCR hiring partner openings.',
      cta: 'Request Placement Info'
    }
  ];

  readonly activeJourneyStep = computed(
    () => this.journeySteps.find((s) => s.num === this.activeStepNum()) ?? this.journeySteps[0]
  );

  readonly faqCategories = [
    { key: 'ALL', label: 'All Topics' },
    { key: 'GENERAL', label: 'General' },
    { key: 'CAMPUS', label: 'Noida Campus' },
    { key: 'SUPPORT', label: 'Backup & Mode' },
    { key: 'PLACEMENT', label: 'Placements' },
    { key: 'FEES', label: 'Demo & EMI' }
  ];

  readonly filteredFaqs = computed(() => {
    const cat = this.selectedFaqCategory();
    return cat === 'ALL' ? this.faqs() : this.faqs().filter((f) => f.category === cat);
  });
  readonly heroMouseY = signal(240);
  readonly scrollY = signal(0);

  readonly categories = signal<CourseCategory[]>([]);
  readonly allCourses = signal<CourseSummary[]>([]);
  readonly batches = signal<PublicBatch[]>([]);
  readonly faqs = signal<FaqItem[]>([]);
  readonly placements = signal<PlacementHighlights>({ partners: [], hiringDrives: [], testimonials: [] });
  readonly masterclasses = FREE_MASTERCLASSES;
  readonly resources = FREE_RESOURCES;

  readonly selectedCategory = signal<string>('');
  readonly courseViewMode = signal<'popular' | 'all' | 'noida'>('popular');
  readonly courseSearch = signal<string>('');
  readonly selectedGoal = signal<string>('');
  readonly openFaqId = signal<number | null>(1);
  readonly mentorOffset = signal(0);

  readonly careerGoals = [
    { key: 'analyst', label: 'Data / BI Analyst', category: 'data-ai', query: 'Analytics', summary: '3–4 Months · Excel, SQL, Power BI & Gen AI · 10–15+ Capstones (Avg ₹5.5–8 LPA)' },
    { key: 'ai', label: 'AI / Data Scientist', category: 'data-ai', query: 'Science', summary: '4–6 Months · Python, ML, Deep Learning & Gen AI · Up to ₹12 LPA Hiring Tracks' },
    { key: 'growth', label: 'Digital Marketer & Designer', category: 'digital-creative', query: '', summary: '3–4 Months · 400+ AI Marketing & Creative Suite Tools · Agency Portfolio' },
    { key: 'sap', label: 'SAP ERP & GST Accountant', category: 'sap-accounting', query: '', summary: '2–4 Months · S/4HANA FICO / MM & Tally Prime GST · Enterprise Finance Roles' },
    { key: 'cloud', label: 'AWS Cloud Engineer', category: 'cloud-engineering', query: '', summary: '3.5 Months · EC2, VPC, IAM, S3, RDS & Deployment Architecture' }
  ];

  readonly activeGoalHint = computed(() =>
    this.careerGoals.find((g) => g.key === this.selectedGoal()) ?? null
  );

  readonly mentors = [
    {
      name: 'Richa Singh',
      role: 'Founder & Career Lead,',
      company: 'SkillCure Academy',
      companyColor: '#2563eb',
      experience: '10+ years exp',
      image: '/assets/mentors/richa-singh.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    },
    {
      name: 'Akhilendra Chouhan',
      role: 'Lead Data & AI Mentor,',
      company: 'Analytics Lead',
      companyColor: '#0284c7',
      experience: '12+ years exp',
      image: '/assets/mentors/akhilendra-chouhan.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    },
    {
      name: 'Vikramaditya Nair',
      role: 'Principal ERP Mentor,',
      company: 'SAP S/4HANA',
      companyColor: '#0f2b5b',
      experience: '11+ years exp',
      image: '/assets/mentors/vikramaditya-nair.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    },
    {
      name: 'Ananya Deshmukh',
      role: 'AI & Growth Lead,',
      company: 'Digital Marketing',
      companyColor: '#ea580c',
      experience: '9+ years exp',
      image: '/assets/mentors/ananya-deshmukh.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    },
    {
      name: 'Siddharth Malhotra',
      role: 'Cloud & Data Architect,',
      company: 'AWS Engineering',
      companyColor: '#0369a1',
      experience: '8+ years exp',
      image: '/assets/mentors/siddharth-malhotra.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    },
    {
      name: 'Rohan Kulkarni',
      role: 'Applied ML & Gen AI,',
      company: 'Data Science',
      companyColor: '#6d28d9',
      experience: '7+ years exp',
      image: '/assets/mentors/rohan-kulkarni.jpg',
      linkedinUrl: 'https://www.linkedin.com/'
    }
  ];

  readonly visibleMentors = computed(() => {
    const start = this.mentorOffset();
    return Array.from({ length: 4 }, (_, idx) => this.mentors[(start + idx) % this.mentors.length]);
  });

  readonly popularCourseCount = computed(() => this.allCourses().filter((c) => c.popular).length);

  readonly visibleCourses = computed(() => {
    const cat = this.selectedCategory();
    const mode = this.courseViewMode();
    const search = this.courseSearch().trim().toLowerCase();
    let list = this.allCourses();

    if (cat) {
      list = list.filter((c) => c.categorySlug === cat);
    } else if (mode === 'popular' && !search) {
      list = list.filter((c) => c.popular);
    } else if (mode === 'noida') {
      list = list.filter((c) => c.deliveryMode.toLowerCase().includes('noida'));
    }

    if (search) {
      list = list.filter((c) =>
        c.title.toLowerCase().includes(search) ||
        c.shortDescription.toLowerCase().includes(search) ||
        (c.techStack ?? []).some((t) => t.toLowerCase().includes(search))
      );
    }

    return mode === 'popular' && !cat && !search ? list.slice(0, 6) : list;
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
    this.api.getCategories().subscribe((d) => this.categories.set(d));
    this.api.getCourses().subscribe((d) => this.allCourses.set(d));
    this.api.getUpcomingBatches().subscribe((d) => this.batches.set(d));
    this.api.getFaqs().subscribe((d) => {
      this.faqs.set(d);
      this.seo.updatePageMeta(
        'SkillCure Academy — Cohort-Based IT, Data Analytics, AI & SAP Coaching in Noida & Live Online',
        'SkillCure Academy offers mentor-led job-ready cohorts in Data Analytics with Gen AI, Data Science, AI + Digital Marketing, SAP S/4HANA FICO & MM, Tally + GST, and AWS Cloud in Sector 2, Noida & Live Online.',
        {
          canonicalPath: '/',
          keywords:
            'SkillCure Academy, IT coaching institute Noida, Data Analytics course Noida, Data Science course Delhi NCR, AI Digital Marketing training Noida, SAP FICO course Noida',
          structuredData: [this.seo.buildOrganizationSchema(), this.seo.buildWebsiteSchema(), this.seo.buildFaqSchema(d)]
        }
      );
    });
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
      this.selectedGoal.set('');
    }
  }

  selectCategory(slug: string): void {
    this.selectedCategory.set(slug);
    this.selectedGoal.set('');
  }

  onSearchCourse(value: string): void {
    this.courseSearch.set(value);
    this.selectedGoal.set('');
  }

  onGoalSelect(key: string): void {
    if (!key) {
      this.resetCourseFilters();
      return;
    }
    const found = this.careerGoals.find((g) => g.key === key);
    if (found) {
      this.selectedGoal.set(found.key);
      this.selectedCategory.set(found.category);
      this.courseSearch.set(found.query);
      this.courseViewMode.set('all');
    }
  }

  resetCourseFilters(): void {
    this.selectedGoal.set('');
    this.selectedCategory.set('');
    this.courseSearch.set('');
    this.courseViewMode.set('popular');
  }

  categoryCount(slug: string): number {
    return this.allCourses().filter((c) => c.categorySlug === slug).length;
  }

  readonly shiftOptions = ['Morning', 'Evening', 'Weekend'];
  readonly batchShifts = signal<Record<string, string>>({});

  getBatchShift(code: string): string {
    return this.batchShifts()[code] ?? 'Morning';
  }

  setBatchShift(code: string, shift: string): void {
    this.batchShifts.update((m) => ({ ...m, [code]: shift }));
  }

  seatFillPercent(batch: PublicBatch): number {
    if (!batch.capacity || batch.capacity <= 0) return 60;
    const booked = Math.max(0, batch.capacity - batch.seatsRemaining);
    return Math.min(95, Math.max(18, Math.round((booked / batch.capacity) * 100)));
  }

  toggleFaq(id: number): void {
    this.openFaqId.set(this.openFaqId() === id ? null : id);
  }

  prevMentors(): void {
    this.mentorOffset.update((i) => (i - 1 + this.mentors.length) % this.mentors.length);
  }

  nextMentors(): void {
    this.mentorOffset.update((i) => (i + 1) % this.mentors.length);
  }
}
