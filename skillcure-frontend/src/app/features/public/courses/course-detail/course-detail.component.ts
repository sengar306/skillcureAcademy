import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PublicApiService } from '../../../../core/services/public-api.service';
import { SeoService } from '../../../../core/services/seo.service';
import { AuthService } from '../../../../core/services/auth.service';
import { EnquiryModalService } from '../../../../core/services/enquiry-modal.service';
import { CourseCompareService } from '../../../../core/services/course-compare.service';
import { EnquiryFormComponent } from '../../../../shared/components/enquiry-form/enquiry-form.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { Tilt3dDirective } from '../../../../shared/directives/tilt-3d.directive';
import { CourseDetail, CourseSummary } from '../../../../shared/models/public.models';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, EnquiryFormComponent, ScrollRevealDirective, Tilt3dDirective],
  template: `
    @if (loading()) {
      <div class="sc-container sc-section loading-state">
        <div class="skeleton-bar"></div>
        <p>Loading cohort curriculum &amp; batch details...</p>
      </div>
    } @else if (!course()) {
      <div class="sc-container sc-section">
        <div class="sc-card empty-box">
          <h1>Course Not Found</h1>
          <p>The program you are looking for is currently unavailable or moved.</p>
          <a routerLink="/courses" class="sc-btn sc-btn--primary">Back to Course Catalog</a>
        </div>
      </div>
    } @else {
      @let c = course()!;

      <!-- 1. EXECUTIVE DARK COURSE HERO -->
      <section class="detail-hero sc-section--dark">
        <div class="sc-container hero-layout">
          <div class="hero-copy hero-in">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a routerLink="/">Home</a> <span>/</span> <a routerLink="/courses">Courses</a> <span>/</span>
              <span class="crumb-current">{{ c.title }}</span>
            </nav>

            <div class="hero-badges">
              <span class="d-pill d-pill--amber">{{ c.categoryName }}</span>
              <span class="d-pill">{{ c.level }}</span>
              <span class="d-pill d-pill--green">★ 4.8 (164 Reviews)</span>
            </div>

            <h1>{{ c.title }}</h1>
            <p class="hero-overview">{{ c.overview }}</p>

            @if (c.techStack?.length) {
              <div class="hero-stack">
                @for (tool of c.techStack!; track tool) {
                  <span>{{ tool }}</span>
                }
              </div>
            }

            <div class="hero-cta-row">
              <button
                type="button"
                class="sc-btn sc-btn--accent"
                (click)="onBuyCourse(c.slug)"
              >
                {{ auth.isAuthenticated() && auth.isStudent() ? 'Buy / Enroll Course →' : '🔒 Login to Buy Course →' }}
              </button>
              <button
                type="button"
                class="sc-btn hero-glass-btn"
                (click)="modal.open(c.slug, 'Book Free Demo: ' + c.title)"
              >
                Free Demo
              </button>
              <button type="button" class="sc-btn hero-glass-btn" (click)="api.downloadBrochure(c)">
                Syllabus ↓
              </button>
              <button
                type="button"
                class="sc-btn hero-compare-btn"
                [class.active]="compare.isSelected(c.slug)"
                (click)="toggleCompare(c)"
              >
                {{ compare.isSelected(c.slug) ? '✓ Added to Compare' : '+ Compare' }}
              </button>
            </div>
          </div>

          <!-- Right Floating Cohort Snapshot Card (No cramped form stack) -->
          <aside class="snapshot-card hero-in" appTilt3d [maxTilt]="3">
            <div class="snap-head">
              <span class="snap-kicker">COHORT SNAPSHOT</span>
              <span class="snap-live">● ADMISSIONS OPEN</span>
            </div>

            <div class="snap-grid">
              <div>
                <small>DURATION</small>
                <strong>{{ c.duration }}</strong>
              </div>
              <div>
                <small>TRAINING</small>
                <strong>{{ c.classesInfo || c.duration }}</strong>
              </div>
              <div>
                <small>CAPSTONES</small>
                <strong>{{ c.projectsCount || '15+' }} Projects</strong>
              </div>
              <div>
                <small>ELIGIBILITY</small>
                <strong>{{ c.eligibility }}</strong>
              </div>
            </div>

            <div class="snap-mode">
              <span>📍 {{ c.deliveryMode }} · 1-Year Backup Classes</span>
            </div>

            <div class="snap-fee">
              <div>
                <small>Program Fee &amp; 0% EMI</small>
                <strong>{{ c.publishedFee > 0 ? ('₹' + (c.publishedFee | number:'1.0-0')) : 'Flexible Monthly EMI Plans' }}</strong>
              </div>
              <button
                type="button"
                class="sc-btn sc-btn--primary snap-btn"
                (click)="modal.open(c.slug, 'Fee & EMI Plan: ' + c.title)"
              >
                Get Fee Details →
              </button>
            </div>
          </aside>
        </div>
      </section>

      <!-- 2. STICKY SECTION JUMP BAR -->
      <nav class="sticky-jump" aria-label="Course sections">
        <div class="sc-container jump-inner">
          <div class="jump-links">
            <a href="#course-outcomes">Outcomes</a>
            <a href="#course-curriculum">Curriculum ({{ c.modules.length }})</a>
            <a href="#course-projects">Projects &amp; Certificate</a>
            @if (c.upcomingBatches.length > 0) {
              <a href="#course-batches">Upcoming Batches</a>
            }
            @if (c.faqs.length > 0) {
              <a href="#course-faqs">FAQs</a>
            }
          </div>
          <button
            type="button"
            class="sc-btn sc-btn--accent jump-cta"
            (click)="modal.open(c.slug, 'Apply / Free Demo: ' + c.title)"
          >
            Book Free Demo →
          </button>
        </div>
      </nav>

      <!-- 3. MAIN CURRICULUM + MENTOR & CALLBACK SIDEBAR -->
      <section class="sc-section sc-grid-bg">
        <div class="sc-container detail-grid">
          <div class="detail-main">
            <!-- Outcomes -->
            <div class="detail-block sc-card" id="course-outcomes" appScrollReveal>
              <span class="sc-eyebrow-line sc-eyebrow-line--left">CAREER OUTCOMES</span>
              <h2>What You Will Master</h2>
              <ul class="outcomes-list">
                @for (item of c.learningOutcomes; track item) {
                  <li><span class="check-dot" aria-hidden="true">✓</span>{{ item }}</li>
                }
              </ul>
            </div>

            <!-- Interactive Curriculum Explorer -->
            <div class="detail-block curriculum-shell" id="course-curriculum" appScrollReveal>
              <div class="curr-head">
                <div>
                  <span class="sc-eyebrow-line sc-eyebrow-line--left">INTERACTIVE SYLLABUS</span>
                  <h2>{{ c.modules.length }} Modules · {{ totalModuleHours() }} Hours of Live Labs</h2>
                </div>
                <div class="curr-controls">
                  <input
                    type="search"
                    class="curr-search"
                    [value]="topicFilter()"
                    (input)="topicFilter.set($any($event.target).value)"
                    placeholder="Filter topics (SQL, Excel, AI...)"
                    aria-label="Filter syllabus modules and topics"
                  />
                  <button type="button" class="expand-btn" (click)="toggleExpandAll()">
                    {{ expandAll() ? 'Collapse All' : 'Expand All' }}
                  </button>
                </div>
              </div>

              @if (filteredModules().length === 0) {
                <div class="curr-empty sc-card">
                  <p>No syllabus topics matched “{{ topicFilter() }}”.</p>
                  <button type="button" class="expand-btn" (click)="topicFilter.set('')">Clear Filter</button>
                </div>
              } @else {
                <div class="modules-list">
                  @for (mod of filteredModules(); track mod.id) {
                    <div class="module-card sc-card" [class.is-open]="isModuleOpen(mod.id)">
                      <button
                        type="button"
                        class="module-header"
                        (click)="toggleModule(mod.id)"
                        [attr.aria-expanded]="isModuleOpen(mod.id)"
                      >
                        <div class="mod-title-wrap">
                          <span class="mod-badge">{{ mod.moduleNumber < 10 ? '0' + mod.moduleNumber : mod.moduleNumber }}</span>
                          <div>
                            <span class="mod-hrs">{{ mod.durationHours }} hrs</span>
                            <h3>{{ mod.title }}</h3>
                          </div>
                        </div>
                        <span class="mod-toggle">{{ isModuleOpen(mod.id) ? '−' : '+' }}</span>
                      </button>
                      @if (isModuleOpen(mod.id)) {
                        <div class="module-body">
                          <p class="mod-summary">{{ mod.summary }}</p>
                          <ul class="topic-grid">
                            @for (topic of mod.topics; track topic) {
                              <li><span aria-hidden="true">→</span> {{ topic }}</li>
                            }
                          </ul>
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Projects & Certificate Split -->
            <div class="two-col-blocks" id="course-projects" appScrollReveal>
              <div class="proj-card-dark">
                <span class="d-pill d-pill--amber">HANDS-ON PORTFOLIO</span>
                <h3>Capstone Projects &amp; Labs</h3>
                <p>{{ c.projectsSummary }}</p>
              </div>
              <div class="detail-block sc-card cert-card-accent">
                <span class="sc-badge sc-badge--success">Verified Credential</span>
                <h3>Certification &amp; Job Assistance</h3>
                <p>{{ c.certificationDetails }}</p>
              </div>
            </div>

            <!-- Upcoming Batches -->
            @if (c.upcomingBatches.length > 0) {
              <div class="detail-block sc-card" id="course-batches" appScrollReveal>
                <span class="sc-eyebrow-line sc-eyebrow-line--left">COHORT TIMINGS</span>
                <h2>Upcoming Batches</h2>
                <div class="batch-rows">
                  @for (b of c.upcomingBatches; track b.batchCode) {
                    <div class="batch-row">
                      <div>
                        <strong>{{ b.batchName }} ({{ b.batchCode }})</strong>
                        <p>{{ b.scheduleText }} · {{ b.centreName }}</p>
                        <small class="batch-start">Starts {{ b.startDate | date:'mediumDate' }}</small>
                      </div>
                      <div class="batch-right">
                        <span class="sc-badge sc-badge--success">{{ b.seatsRemaining }} seats left</span>
                        <button
                          type="button"
                          class="sc-btn sc-btn--primary batch-cta"
                          (click)="modal.open(c.slug, 'Reserve Seat: ' + b.batchName)"
                        >
                          Reserve Seat →
                        </button>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Interactive FAQs -->
            @if (c.faqs.length > 0) {
              <div class="detail-block sc-card" id="course-faqs" appScrollReveal>
                <span class="sc-eyebrow-line sc-eyebrow-line--left">PROGRAM FAQS</span>
                <h2>Frequently Asked Questions</h2>
                <div class="faq-stack">
                  @for (faq of c.faqs; track faq.id) {
                    <div class="faq-row">
                      <button
                        type="button"
                        class="faq-trigger"
                        (click)="toggleFaq(faq.id)"
                        [attr.aria-expanded]="openFaqId() === faq.id"
                      >
                        <span>{{ faq.question }}</span>
                        <span class="mod-toggle">{{ openFaqId() === faq.id ? '−' : '+' }}</span>
                      </button>
                      @if (openFaqId() === faq.id) {
                        <p class="faq-ans">{{ faq.answer }}</p>
                      }
                    </div>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Sticky Right Sidebar: Mentor + Callback Form -->
          <aside class="detail-sidebar">
            @if (c.trainer) {
              <div class="sc-card trainer-card" appScrollReveal>
                <div class="trainer-top">
                  @if (mentorImage()) {
                    <img [src]="mentorImage()!" [alt]="c.trainer.fullName" class="trainer-photo" />
                  } @else {
                    <div class="trainer-avatar">{{ c.trainer.fullName.charAt(0) }}</div>
                  }
                  <div>
                    <span class="sc-badge">{{ c.trainer.experienceYears }}+ Yrs Exp</span>
                    <h3>{{ c.trainer.fullName }}</h3>
                    <p class="trainer-headline">{{ c.trainer.headline }}</p>
                  </div>
                </div>
                <p class="trainer-bio">{{ c.trainer.bio }}</p>
                <div class="trainer-focus">
                  <strong>Specializations:</strong> {{ c.trainer.specialization }}
                </div>
              </div>
            }

            <div class="sc-card sidebar-enquiry">
              <span class="side-kicker">INSTANT SYLLABUS &amp; FEE INFO</span>
              <h3>Enquire for {{ c.title }}</h3>
              <p>Get detailed module PDFs, Noida &amp; online batch dates, and 0% EMI details.</p>
              <app-enquiry-form
                formId="course-detail"
                [preselectedCourseSlug]="c.slug"
                sourceCode="COURSE_DETAIL"
                [showRemarks]="false"
                submitLabel="Request Syllabus & Callback →"
              />
            </div>
          </aside>
        </div>
      </section>
    }
  `,
  styles: [`
    .loading-state { text-align: center; color: var(--sc-slate-600); }
    .skeleton-bar {
      width: 240px; height: 10px; border-radius: 999px; margin: 0 auto 12px;
      background: linear-gradient(90deg, #e2e8f0, #cbd5e1, #e2e8f0);
    }
    .hero-in { animation: fadeSlide 0.55s ease both; }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .detail-hero { padding: 54px 0 62px; }
    .hero-layout {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 42px;
      align-items: center;
    }
    .breadcrumb {
      display: flex; flex-wrap: wrap; gap: 6px;
      font-size: 0.82rem; color: #94a3b8; margin-bottom: 14px;
    }
    .breadcrumb a:hover { color: #fbbf24; }
    .crumb-current { color: #e2e8f0; font-weight: 600; }
    .hero-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .d-pill {
      display: inline-flex; align-items: center;
      font-size: 0.74rem; font-weight: 700; padding: 4px 11px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.12); color: #e2e8f0;
    }
    .d-pill--amber { background: rgba(251, 191, 36, 0.16); color: #fbbf24; }
    .d-pill--green { background: rgba(34, 197, 94, 0.16); color: #86efac; }
    .hero-copy h1 {
      color: #fff; font-size: clamp(2rem, 3.6vw, 2.95rem); font-weight: 800; margin-bottom: 14px;
    }
    .hero-overview { color: #cbd5e1; font-size: 1.02rem; line-height: 1.6; margin: 0 0 18px; }
    .hero-stack { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
    .hero-stack span {
      background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16);
      padding: 5px 11px; border-radius: 8px; font-size: 0.79rem; font-weight: 600; color: #f1f5f9;
    }
    .hero-cta-row { display: flex; flex-wrap: wrap; gap: 11px; }
    .hero-glass-btn {
      background: rgba(255, 255, 255, 0.1); color: #fff; border-color: rgba(255, 255, 255, 0.24);
    }
    .hero-glass-btn:hover { background: rgba(255, 255, 255, 0.2); }
    .hero-compare-btn {
      background: transparent; color: #cbd5e1; border-color: rgba(255, 255, 255, 0.2);
    }
    .hero-compare-btn.active {
      background: #1d4ed8; color: #fff; border-color: #60a5fa;
    }
    .snapshot-card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(10px);
      border-radius: 22px;
      padding: 24px;
      color: #fff;
      box-shadow: 0 28px 60px -18px rgba(0, 0, 0, 0.5);
    }
    .snap-head {
      display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 16px;
    }
    .snap-kicker { font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; color: #93c5fd; }
    .snap-live { font-size: 0.68rem; font-weight: 800; color: #86efac; }
    .snap-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px;
    }
    .snap-grid > div {
      padding: 12px; border-radius: 12px;
      background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .snap-grid small { display: block; font-size: 0.66rem; font-weight: 700; color: #94a3b8; margin-bottom: 3px; }
    .snap-grid strong { font-size: 0.9rem; color: #fff; }
    .snap-mode {
      font-size: 0.8rem; color: #dbeafe; padding: 9px 12px; border-radius: 10px;
      background: rgba(37, 99, 235, 0.25); margin-bottom: 16px;
    }
    .snap-fee {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      padding-top: 14px; border-top: 1px solid rgba(255, 255, 255, 0.14);
    }
    .snap-fee small { display: block; font-size: 0.72rem; color: #cbd5e1; }
    .snap-fee strong { font-size: 1rem; color: #fbbf24; }
    .snap-btn { padding: 10px 16px; font-size: 0.85rem; }

    .sticky-jump {
      position: sticky; top: 74px; z-index: 600;
      background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--sc-border);
    }
    .jump-inner {
      display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 10px; padding-bottom: 10px;
    }
    .jump-links { display: flex; flex-wrap: wrap; gap: 18px; font-size: 0.84rem; font-weight: 700; color: var(--sc-slate-600); }
    .jump-links a:hover { color: var(--sc-primary); }
    .jump-cta { padding: 8px 15px; font-size: 0.8rem; min-height: 36px; }

    .detail-grid { display: grid; grid-template-columns: 1.32fr 0.68fr; gap: 30px; align-items: start; }
    .detail-main { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
    .detail-block { padding: 26px; }
    .detail-block h2, .detail-block h3 { margin-bottom: 14px; }
    .curriculum-shell { padding: 0; }
    .outcomes-list {
      list-style: none; padding: 0; margin: 0;
      display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 0.92rem; color: var(--sc-slate-700);
    }
    .outcomes-list li { display: flex; gap: 10px; align-items: flex-start; }
    .check-dot {
      width: 22px; height: 22px; border-radius: 999px; flex-shrink: 0;
      background: var(--sc-primary-soft); color: var(--sc-primary); font-weight: 800; font-size: 0.72rem;
      display: grid; place-items: center; margin-top: 2px;
    }
    .curr-head {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px; margin-bottom: 16px;
    }
    .curr-head h2 { margin-bottom: 0; }
    .curr-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .curr-search {
      border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 12px; font-size: 0.84rem;
      font-family: inherit; min-width: 210px; background: #fff;
    }
    .expand-btn {
      border: 1px solid var(--sc-border); background: #fff; color: var(--sc-navy); font-family: inherit;
      font-size: 0.8rem; font-weight: 700; padding: 8px 12px; border-radius: 10px; cursor: pointer;
    }
    .expand-btn:hover { border-color: var(--sc-primary); color: var(--sc-primary); }
    .curr-empty { padding: 28px; text-align: center; color: var(--sc-slate-600); }
    .modules-list { display: flex; flex-direction: column; gap: 12px; }
    .module-card.is-open { border-color: #93c5fd; box-shadow: var(--sc-shadow-md); }
    .module-header {
      width: 100%; background: #fff; border: none; padding: 16px 18px; text-align: left;
      display: flex; justify-content: space-between; align-items: center; gap: 12px; cursor: pointer; font-family: inherit;
    }
    .mod-title-wrap { display: flex; align-items: center; gap: 14px; }
    .mod-badge {
      width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
      background: #eff6ff; color: var(--sc-primary); font-weight: 800; font-size: 0.9rem;
      display: grid; place-items: center;
    }
    .module-card.is-open .mod-badge { background: var(--sc-primary); color: #fff; }
    .mod-hrs { display: block; font-size: 0.72rem; font-weight: 700; color: var(--sc-primary); text-transform: uppercase; }
    .module-header h3 { margin: 2px 0 0; font-size: 1.03rem; }
    .mod-toggle { color: var(--sc-primary); font-size: 1.25rem; font-weight: 700; flex-shrink: 0; }
    .module-body { padding: 14px 20px 18px; border-top: 1px solid var(--sc-border); background: #fbfdff; }
    .mod-summary { margin: 0 0 10px; font-size: 0.9rem; color: var(--sc-slate-600); }
    .topic-grid {
      list-style: none; margin: 0; padding: 0;
      display: grid; grid-template-columns: 1fr 1fr; gap: 7px 14px; font-size: 0.85rem; color: var(--sc-slate-700);
    }
    .topic-grid li { display: flex; gap: 6px; }
    .topic-grid span { color: var(--sc-primary); font-weight: 700; }

    .two-col-blocks { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .proj-card-dark {
      background: linear-gradient(145deg, #071738 0%, #0a2463 100%);
      color: #e2e8f0; padding: 26px; border-radius: 16px;
    }
    .proj-card-dark h3 { color: #fff; margin: 12px 0 8px; }
    .proj-card-dark p, .cert-card-accent p { margin: 0; font-size: 0.9rem; line-height: 1.55; }
    .cert-card-accent { border-top: 4px solid #0d9488; }
    .cert-card-accent h3 { margin-top: 10px; }

    .batch-rows { display: flex; flex-direction: column; gap: 12px; }
    .batch-row {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px;
      padding: 15px 16px; border-radius: 14px; background: var(--sc-surface-muted); border: 1px solid var(--sc-border);
    }
    .batch-row p { margin: 4px 0 2px; font-size: 0.85rem; color: var(--sc-slate-600); }
    .batch-start { font-size: 0.78rem; font-weight: 700; color: var(--sc-primary); }
    .batch-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
    .batch-cta { padding: 7px 14px; font-size: 0.8rem; min-height: 36px; }

    .faq-stack { display: flex; flex-direction: column; }
    .faq-row { border-bottom: 1px solid var(--sc-border); }
    .faq-row:last-child { border-bottom: none; }
    .faq-trigger {
      width: 100%; border: none; background: transparent; padding: 14px 0; text-align: left;
      display: flex; justify-content: space-between; gap: 12px; cursor: pointer;
      font-family: inherit; font-size: 0.94rem; font-weight: 700; color: var(--sc-navy);
    }
    .faq-ans { margin: 0 0 14px; font-size: 0.88rem; color: var(--sc-slate-600); }

    .detail-sidebar { display: flex; flex-direction: column; gap: 20px; position: sticky; top: 136px; }
    .trainer-card, .sidebar-enquiry { padding: 22px; box-shadow: var(--sc-shadow-md); }
    .trainer-top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .trainer-photo {
      width: 58px; height: 58px; border-radius: 14px; object-fit: cover; object-position: center top; flex-shrink: 0;
    }
    .trainer-avatar {
      width: 54px; height: 54px; border-radius: 14px; flex-shrink: 0;
      background: linear-gradient(135deg, #1d4ed8 0%, #0a2463 100%);
      color: #fff; font-weight: 800; font-size: 1.25rem; display: grid; place-items: center;
    }
    .trainer-top h3 { margin: 5px 0 2px; font-size: 1.04rem; }
    .trainer-headline { margin: 0; color: var(--sc-primary); font-weight: 600; font-size: 0.78rem; }
    .trainer-bio { font-size: 0.85rem; color: var(--sc-slate-600); margin: 0 0 10px; }
    .trainer-focus { font-size: 0.8rem; color: var(--sc-slate-700); padding-top: 10px; border-top: 1px solid var(--sc-border); }
    .side-kicker { display: block; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; color: var(--sc-primary); margin-bottom: 4px; }
    .sidebar-enquiry h3 { font-size: 1.12rem; margin-bottom: 4px; }
    .sidebar-enquiry > p { margin: 0 0 12px; font-size: 0.82rem; color: var(--sc-slate-600); }
    .empty-box { padding: 40px; text-align: center; }

    @media (max-width: 1020px) {
      .hero-layout, .detail-grid, .two-col-blocks, .outcomes-list, .topic-grid {
        grid-template-columns: 1fr;
      }
      .detail-sidebar { position: static; }
      .sticky-jump { display: none; }
    }
  `]
})
export class CourseDetailComponent implements OnInit {
  readonly api = inject(PublicApiService);
  readonly auth = inject(AuthService);
  readonly modal = inject(EnquiryModalService);
  readonly compare = inject(CourseCompareService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  readonly loading = signal(true);
  readonly course = signal<CourseDetail | null>(null);
  readonly openModuleId = signal<number | null>(null);
  readonly expandAll = signal(false);
  readonly topicFilter = signal('');
  readonly openFaqId = signal<number | null>(null);

  readonly totalModuleHours = computed(() =>
    (this.course()?.modules ?? []).reduce((sum, m) => sum + (m.durationHours || 0), 0)
  );

  readonly filteredModules = computed(() => {
    const c = this.course();
    if (!c) return [];
    const q = this.topicFilter().trim().toLowerCase();
    if (!q) return c.modules;
    return c.modules.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.topics.some((t) => t.toLowerCase().includes(q))
    );
  });

  readonly mentorImage = computed(() => {
    const c = this.course();
    const text = `${c?.trainer?.fullName || ''} ${c?.slug || ''}`.toLowerCase();
    if (text.includes('akhilendra')) return '/assets/mentors/akhilendra-chouhan.jpg';
    if (text.includes('richa')) return '/assets/mentors/richa-singh.jpg';
    if (text.includes('sap') || text.includes('tally')) return '/assets/mentors/vikramaditya-nair.jpg';
    if (text.includes('marketing') || text.includes('design')) return '/assets/mentors/ananya-deshmukh.jpg';
    if (text.includes('aws') || text.includes('cloud')) return '/assets/mentors/siddharth-malhotra.jpg';
    if (text.includes('machine') || text.includes('science')) return '/assets/mentors/rohan-kulkarni.jpg';
    return null;
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.loading.set(true);
      this.expandAll.set(false);
      this.topicFilter.set('');
      this.api.getCourseBySlug(slug).subscribe((detail) => {
        this.course.set(detail);
        this.loading.set(false);
        if (detail) {
          this.openModuleId.set(detail.modules[0]?.id ?? null);
          this.openFaqId.set(detail.faqs[0]?.id ?? null);
          const canonicalPath = `/courses/${detail.slug}`;
          this.seo.updatePageMeta(detail.title, detail.shortDescription, {
            canonicalPath,
            keywords: `${detail.title}, ${detail.categoryName} training Noida, SkillCure Academy ${detail.title}, live cohort ${detail.categoryName}, job placement course Delhi NCR`,
            structuredData: [
              this.seo.buildOrganizationSchema(),
              this.seo.buildCourseSchema(detail),
              this.seo.buildBreadcrumbSchema(canonicalPath, detail.title),
              ...(detail.faqs?.length ? [this.seo.buildFaqSchema(detail.faqs)] : []),
            ],
          });
        }
      });
    });
  }

  isModuleOpen(id: number): boolean {
    return this.expandAll() || !!this.topicFilter().trim() || this.openModuleId() === id;
  }

  toggleModule(id: number): void {
    if (this.expandAll()) {
      this.expandAll.set(false);
    }
    this.openModuleId.set(this.openModuleId() === id ? null : id);
  }

  toggleExpandAll(): void {
    this.expandAll.update((v) => !v);
  }

  toggleFaq(id: number): void {
    this.openFaqId.set(this.openFaqId() === id ? null : id);
  }

  toggleCompare(detail: CourseDetail): void {
    const summary: CourseSummary = {
      id: detail.id,
      title: detail.title,
      slug: detail.slug,
      shortDescription: detail.shortDescription,
      duration: detail.duration,
      deliveryMode: detail.deliveryMode,
      level: detail.level,
      publishedFee: detail.publishedFee,
      popular: true,
      categoryName: detail.categoryName,
      categorySlug: detail.categorySlug,
      brochureUrl: detail.brochureUrl,
      techStack: detail.techStack,
      projectsCount: detail.projectsCount,
      classesInfo: detail.classesInfo
    };
    this.compare.toggle(summary);
  }

  onBuyCourse(slug: string): void {
    if (this.auth.isAuthenticated() && this.auth.isStudent()) {
      void this.router.navigate(['/student/dashboard'], { queryParams: { tab: 'COURSES', buy: slug } });
      return;
    }
    void this.router.navigate(['/login'], { queryParams: { redirectCourse: slug } });
  }
}
