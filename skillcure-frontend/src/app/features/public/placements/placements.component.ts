import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { Tilt3dDirective } from '../../../shared/directives/tilt-3d.directive';
import { PartnerLogoComponent } from '../../../shared/components/partner-logo/partner-logo.component';
import { HiringDrive, PartnerCompany, PlacementHighlights, Testimonial } from '../../../shared/models/public.models';

type TrackFilter = 'ALL' | 'DATA' | 'MARKETING' | 'ERP';
type ModeFilter = 'ALL' | 'NOIDA' | 'REMOTE';
type PartnerTierFilter = 'ALL' | 'CONSULTING' | 'FINTECH' | 'IT';

@Component({
  selector: 'app-placements',
  standalone: true,
  imports: [CommonModule, RouterLink, ScrollRevealDirective, CountUpDirective, Tilt3dDirective, PartnerLogoComponent],
  template: `
    <!-- 1. EXECUTIVE OUTCOMES HERO + COHORT MIX TELEMETRY -->
    <section class="placements-hero sc-section--dark">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="sc-container p-hero-grid">
        <div class="hero-in">
          <span class="p-eyebrow">
            <span class="eyebrow-logo">
              <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="16" height="16" />
            </span>
            PLACEMENT CELL · 45–60+ MONTHLY HIRING DRIVES
          </span>
          <h1>
            Structured Career Prep &amp; <span class="p-sky">Verified Tech Offers</span>
          </h1>
          <p class="p-lead">
            From 15+ real portfolio capstones to ATS resume clinics and mock technical panels, SkillCure Academy backs every learner across Noida &amp; Live Online for a full year after cohort completion.
          </p>
          <div class="p-hero-actions">
            <a href="#readiness-check" class="sc-btn sc-btn--accent">Check My Placement Readiness →</a>
            <a href="#hiring-drives" class="sc-btn p-glass-btn">Browse Active Drives ({{ placements().hiringDrives.length }})</a>
          </div>
          <div class="p-trust-line">
            <span>✓ 1-Year Post-Course Placement Support</span>
            <span>✓ 4.8 ★ Across 164 Google Reviews</span>
            <span>✓ Free Interview Prep &amp; Resume Audits</span>
          </div>
        </div>

        <div class="p-bento" appTilt3d [maxTilt]="3">
          <div class="p-bento-head">
            <span>CAREER OUTCOMES SNAPSHOT</span>
            <span class="p-live"><i aria-hidden="true"></i> NOIDA · DELHI NCR · HYBRID</span>
          </div>

          <div class="p-bento-grid">
            <div class="p-stat">
              <strong [appCountUp]="1200" suffix="+">1,200+</strong>
              <span>LEARNERS PLACED</span>
            </div>
            <div class="p-stat">
              <strong [appCountUp]="6.5" [decimals]="1" prefix="₹ " suffix=" LPA">₹ 6.5 LPA</strong>
              <span>AVERAGE PACKAGE</span>
            </div>
            <div class="p-stat">
              <strong [appCountUp]="12" prefix="₹ " suffix=" LPA">₹ 12 LPA</strong>
              <span>HIGHEST OFFER</span>
            </div>
            <div class="p-stat">
              <strong [appCountUp]="500" suffix="+">500+</strong>
              <span>HIRING PARTNERS</span>
            </div>
          </div>

          <div class="mix-strip">
            <div class="mix-head">
              <span>COHORT BACKGROUND MIX</span>
              <strong>Avg Time to First Offer: 42 Days</strong>
            </div>
            <div class="mix-bar" aria-label="Placed learner background distribution">
              <span class="mix-seg mix-non-tech" style="width: 54%"></span>
              <span class="mix-seg mix-tech" style="width: 28%"></span>
              <span class="mix-seg mix-switch" style="width: 18%"></span>
            </div>
            <div class="mix-legend">
              <span><i class="dot dot--sky"></i>54% Non-Tech / B.Com / BA</span>
              <span><i class="dot dot--blue"></i>28% B.Tech / BCA / MCA</span>
              <span><i class="dot dot--emerald"></i>18% Working Switchers</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. CONNECTED 4-STEP PLACEMENT ENGINE + INSTANT READINESS ESTIMATOR -->
    <section class="sc-section" id="readiness-check">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">HOW PLACEMENT PREP WORKS</span>
          <h2 class="sc-section-title">From Day-One Fundamentals to Direct Partner Offers</h2>
          <p class="sc-section-subtitle centered-sub">
            Select any milestone below to inspect mentor deliverables, or run a 10-second placement readiness check for your profile.
          </p>
        </div>

        <div class="stepper-rail">
          @for (stage of prepStages; track stage.num; let idx = $index) {
            <button
              type="button"
              class="sc-card step-node"
              [class.active]="activeStageNum() === stage.num"
              [class.completed]="stageIndex() > idx"
              (click)="activeStageNum.set(stage.num)"
            >
              <div class="step-top">
                <span class="step-badge">{{ stage.num }}</span>
                <span class="step-tag">{{ stage.tag }}</span>
              </div>
              <h3>{{ stage.title }}</h3>
              <p>{{ stage.summary }}</p>
            </button>
          }
        </div>

        <!-- Stage Spotlight + Interactive Profile Readiness Estimator -->
        <div class="engine-workbench">
          <div class="sc-card stage-panel">
            <span class="spot-kicker">STAGE {{ activeStage().num }} VERIFIED DELIVERABLE</span>
            <h3>{{ activeStage().title }} — {{ activeStage().deliverable }}</h3>
            <p class="stage-desc">{{ activeStage().detail }}</p>
            <div class="stage-checks">
              @for (item of activeStage().checklist; track item) {
                <span>✓ {{ item }}</span>
              }
            </div>
            <div class="stage-cta-row">
              <button
                type="button"
                class="sc-btn sc-btn--primary"
                (click)="modal.open('', 'Placement Readiness Audit: ' + activeStage().title)"
              >
                Book 1-on-1 Audit →
              </button>
              <a routerLink="/courses" class="link-btn">Explore Eligible Programs →</a>
            </div>
          </div>

          <div class="sc-card readiness-calc">
            <div class="calc-head">
              <span class="spot-kicker">INTERACTIVE 10-SEC CHECK</span>
              <h3>Placement Readiness Estimator</h3>
            </div>

            <div class="calc-controls">
              <label>
                <span>Target Career Track</span>
                <div class="chip-row">
                  @for (opt of trackOptions; track opt.key) {
                    <button
                      type="button"
                      [class.active]="calcTrack() === opt.key"
                      (click)="calcTrack.set(opt.key)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              </label>

              <label>
                <span>Current Qualification / Stage</span>
                <div class="chip-row">
                  @for (bg of bgOptions; track bg.key) {
                    <button
                      type="button"
                      [class.active]="calcBg() === bg.key"
                      (click)="calcBg.set(bg.key)"
                    >
                      {{ bg.label }}
                    </button>
                  }
                </div>
              </label>

              <label>
                <span>Live Capstone Projects Ready</span>
                <div class="chip-row">
                  <button type="button" [class.active]="calcProjects() === 0" (click)="calcProjects.set(0)">Starting Fresh (0)</button>
                  <button type="button" [class.active]="calcProjects() === 1" (click)="calcProjects.set(1)">1–2 Projects</button>
                  <button type="button" [class.active]="calcProjects() === 3" (click)="calcProjects.set(3)">3+ Projects</button>
                </div>
              </label>
            </div>

            <div class="calc-result">
              <div class="score-head">
                <div>
                  <small>Estimated Drive Readiness</small>
                  <strong>{{ readinessPlan().score }}% · {{ readinessPlan().band }}</strong>
                </div>
                <span class="ctc-chip">Target: {{ readinessPlan().targetCtc }}</span>
              </div>
              <div class="score-track">
                <div class="score-fill" [style.width.%]="readinessPlan().score"></div>
              </div>
              <p class="calc-advice">{{ readinessPlan().recommendation }}</p>
              <button
                type="button"
                class="sc-btn sc-btn--accent calc-cta"
                (click)="modal.open('', 'Readiness Plan (' + calcTrack() + ' · ' + readinessPlan().score + '%)')"
              >
                Get Personalized Placement Roadmap →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. INTERACTIVE HIRING DRIVES BOARD -->
    <section class="sc-section sc-grid-bg" id="hiring-drives">
      <div class="sc-container">
        <div class="header-flex" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">ACTIVE HIRING PIPELINE</span>
            <h2 class="sc-section-title">Upcoming Hiring Drive Tracks</h2>
            <p class="sc-section-subtitle p-sub-compact">
              Showing <strong>{{ filteredDrives().length }}</strong> curated partner drive tracks open for SkillCure alumni &amp; finishing cohorts.
            </p>
          </div>

          <div class="filter-toolbar">
            <div class="drive-filters" role="tablist" aria-label="Filter hiring drives by track">
              @for (tab of driveFilterTabs; track tab.key) {
                <button
                  type="button"
                  role="tab"
                  class="pill"
                  [class.active]="selectedDriveTrack() === tab.key"
                  [attr.aria-selected]="selectedDriveTrack() === tab.key"
                  (click)="selectedDriveTrack.set(tab.key)"
                >
                  {{ tab.label }} <span class="pill-cnt">{{ countDrivesFor(tab.key) }}</span>
                </button>
              }
            </div>

            <div class="mode-filters" aria-label="Filter hiring drives by location">
              <button type="button" class="m-chip" [class.active]="selectedDriveMode() === 'ALL'" (click)="selectedDriveMode.set('ALL')">All Modes</button>
              <button type="button" class="m-chip" [class.active]="selectedDriveMode() === 'NOIDA'" (click)="selectedDriveMode.set('NOIDA')">Noida / NCR</button>
              <button type="button" class="m-chip" [class.active]="selectedDriveMode() === 'REMOTE'" (click)="selectedDriveMode.set('REMOTE')">Hybrid / Remote</button>
            </div>
          </div>
        </div>

        @if (filteredDrives().length === 0) {
          <div class="sc-card empty-drives">
            <p>No drives match that exact combination right now.</p>
            <button type="button" class="sc-btn sc-btn--primary" (click)="selectedDriveTrack.set('ALL'); selectedDriveMode.set('ALL')">
              Reset Filters
            </button>
          </div>
        } @else {
          <div class="drives-grid">
            @for (drive of filteredDrives(); track drive.id; let idx = $index) {
              <article class="drive-card sc-card" appScrollReveal [revealDelay]="idx * 55">
                <div class="drive-status-row">
                  <span class="status-dot-chip">
                    <i aria-hidden="true"></i> Applications Open
                  </span>
                  <span class="mode-tag">{{ driveModeLabel(drive) }}</span>
                </div>

                <div class="drive-head">
                  <div class="cal-tile" aria-hidden="true">
                    <span class="cal-month">{{ drive.driveDate | date:'MMM' }}</span>
                    <strong class="cal-day">{{ drive.driveDate | date:'dd' }}</strong>
                  </div>
                  <div class="drive-head-info">
                    <span class="company-kicker">{{ drive.companyName }}</span>
                    <h3>{{ drive.roleTitle }}</h3>
                    <span class="ctc-badge">{{ drive.ctcRange }}</span>
                  </div>
                </div>

                <div class="drive-meta-box">
                  <span><strong>Location:</strong> {{ drive.location }}</span>
                  <span><strong>Eligibility:</strong> {{ drive.eligibility }}</span>
                </div>

                <div class="drive-footer">
                  <span class="drive-date-txt">Schedule: {{ drive.driveDate | date:'mediumDate' }}</span>
                  <button
                    type="button"
                    class="sc-btn sc-btn--primary drive-apply-btn"
                    (click)="modal.open('', 'Apply / Check Fit: ' + drive.roleTitle)"
                  >
                    Apply / Check Fit →
                  </button>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </section>

    <!-- 4. DEDICATED HIRING PARTNER ECOSYSTEM -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container">
        <div class="header-flex" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">500+ HIRING NETWORK</span>
            <h2 class="sc-section-title">Where SkillCure Learners Interview</h2>
            <p class="sc-section-subtitle p-sub-compact">
              Explore top corporate recruiters, consulting practices, and Noida tech teams hiring across roles.
            </p>
          </div>
          <div class="drive-filters">
            @for (tier of partnerTierTabs; track tier.key) {
              <button
                type="button"
                class="pill"
                [class.active]="selectedPartnerTier() === tier.key"
                (click)="selectedPartnerTier.set(tier.key)"
              >
                {{ tier.label }}
              </button>
            }
          </div>
        </div>

        <div class="partners-grid" appScrollReveal [revealDelay]="50">
          @for (partner of filteredPartners(); track partner.id) {
            <div class="partner-card sc-card">
              <app-partner-logo [name]="partner.name" [logoText]="partner.logoText" />
              <div class="partner-meta">
                <strong>{{ partner.name }}</strong>
                <small>{{ partner.industry }}</small>
                <span class="role-hint">{{ partnerRoleHint(partner) }}</span>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 5. RECENTLY PLACED STUDENTS (ADMIN-PUBLISHED) -->
    @if ((placements().placedStudents || []).length > 0) {
      <section class="sc-section" id="placed-students">
        <div class="sc-container">
          <div class="header-flex" appScrollReveal>
            <div>
              <span class="sc-eyebrow-line sc-eyebrow-line--left">RECENT STUDENT PLACEMENTS</span>
              <h2 class="sc-section-title">Placed Students &amp; Hiring Companies</h2>
              <p class="sc-section-subtitle p-sub-compact">
                Verified SkillCure learners placed across analytics, data science, SAP ERP, and digital marketing teams.
              </p>
            </div>
          </div>

          <div class="placed-grid">
            @for (ps of placements().placedStudents || []; track ps.id; let idx = $index) {
              <article class="placed-card sc-card" appScrollReveal [revealDelay]="idx * 50">
                <div class="placed-top">
                  @if (ps.studentPhotoUrl) {
                    <img [src]="ps.studentPhotoUrl" [alt]="ps.studentName" class="placed-photo" loading="lazy" />
                  } @else {
                    <div class="placed-photo-fb">{{ ps.studentName.charAt(0) }}</div>
                  }
                  <div class="placed-identity">
                    <strong>{{ ps.studentName }}</strong>
                    <span class="placed-role">{{ ps.positionTitle }}</span>
                    @if (ps.courseTitle) {
                      <small>{{ ps.courseTitle }}</small>
                    }
                  </div>
                  @if (ps.packageOffered) {
                    <span class="pkg-pill">{{ ps.packageOffered }}</span>
                  }
                </div>

                @if (ps.quote) {
                  <p class="placed-quote">“{{ ps.quote }}”</p>
                }

                <div class="placed-company-bar">
                  <div class="co-badge">
                    @if (ps.companyLogoUrl && !failedLogos().has(ps.id)) {
                      <img [src]="ps.companyLogoUrl" [alt]="ps.companyName" class="co-logo-img" loading="lazy" (error)="markLogoFailed(ps.id)" />
                    } @else {
                      <app-partner-logo [name]="ps.companyName" />
                    }
                    <div>
                      <small>PLACED AT</small>
                      <strong>{{ ps.companyName }}</strong>
                    </div>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- 6. VERIFIED BEFORE -> AFTER ALUMNI TRANSFORMATIONS -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="header-flex" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">VERIFIED CAREER TRANSITIONS</span>
            <h2 class="sc-section-title">Alumni Outcomes &amp; Google Reviews (4.8 ★)</h2>
            <p class="sc-section-subtitle p-sub-compact">
              Real learners who built live project portfolios in Noida &amp; Live Online and cleared technical interviews.
            </p>
          </div>

          <div class="drive-filters">
            @for (st of storyTabs; track st.key) {
              <button
                type="button"
                class="pill"
                [class.active]="selectedStoryFilter() === st.key"
                (click)="selectedStoryFilter.set(st.key)"
              >
                {{ st.label }}
              </button>
            }
          </div>
        </div>

        <div class="stories-grid">
          @for (t of filteredStories(); track t.id; let idx = $index) {
            <article class="story-card sc-card" appScrollReveal [revealDelay]="idx * 50">
              <div class="story-head">
                <div class="story-avatar">{{ t.studentName.charAt(0) }}</div>
                <div>
                  <strong>{{ t.studentName }}</strong>
                  <small>{{ t.courseTitle }}</small>
                </div>
                <span class="verified-rating" aria-label="5 out of 5 stars">★ {{ t.rating }}.0</span>
              </div>

              <div class="transition-strip">
                <div class="tr-col">
                  <span>BEFORE</span>
                  <strong>{{ alumniBeforeRole(t) }}</strong>
                </div>
                <span class="tr-arrow" aria-hidden="true">→</span>
                <div class="tr-col tr-col--after">
                  <span>PLACED AS</span>
                  <strong>{{ t.placedRole }}</strong>
                </div>
              </div>

              <p class="quote">“{{ t.quote }}”</p>

              <div class="story-outcome">
                <span class="company-tag">{{ t.companyName }}</span>
                <span class="google-tag">✓ Verified Google / Alumni Outcome</span>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 6. EXECUTIVE PLACEMENT DESK BANNER & TRANSPARENCY -->
    <section class="sc-section sc-section--muted p-cta-band">
      <div class="sc-container">
        <div class="placement-desk-card sc-section--dark">
          <div class="desk-copy">
            <div class="desk-brand-row">
              <span class="desk-logo-box">
                <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="28" height="28" />
              </span>
              <span>SKILLCURE ACADEMY PLACEMENT DESK · NOIDA SECTOR 2</span>
            </div>
            <h2>Ready to Map Your Transition &amp; Target Package?</h2>
            <p>
              Speak directly with our Noida Sector 15 Metro campus placement team for sample resumes, recent cohort offers, and a tailored skill-gap review.
            </p>
          </div>
          <div class="desk-actions">
            <button type="button" class="sc-btn sc-btn--accent" (click)="modal.open('', 'Schedule Placement Cell Call')">
              Book Placement Call →
            </button>
            <a
              href="https://wa.me/918595385355?text=Hi%20SkillCure%20Placement%20Team%2C%20I%20would%20like%20to%20know%20about%20hiring%20drives%20and%20placement%20support."
              target="_blank"
              rel="noopener noreferrer"
              class="sc-btn sc-btn--whatsapp"
            >
              WhatsApp Placement Desk
            </a>
          </div>
        </div>

        <p class="transparency-note">
          4.8 ★ Google Rating across 164 reviews. SkillCure Academy provides 1 year of post-course placement assistance, resume clinics, mock interview panels, and 45–60+ monthly partner hiring drives; final offers depend on assessment readiness and employer selection.
        </p>
      </div>
    </section>
  `,
  styles: [`
    .placements-hero { position: relative; overflow: hidden; padding: 54px 0 64px; }
    .hero-glow {
      position: absolute; inset: 0; pointer-events: none;
      background: radial-gradient(circle at 75% 22%, rgba(60, 160, 244, 0.22), transparent 44%),
                  radial-gradient(circle at 12% 80%, rgba(2, 92, 224, 0.24), transparent 45%);
    }
    .hero-in { position: relative; animation: fadeSlide 0.55s ease both; }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .p-hero-grid {
      position: relative; display: grid; grid-template-columns: 1.06fr 0.94fr;
      gap: 40px; align-items: center;
    }
    .p-eyebrow {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em;
      color: #7dd3fc; background: rgba(60, 160, 244, 0.14);
      border: 1px solid rgba(60, 160, 244, 0.34);
      padding: 4px 12px 4px 5px; border-radius: 999px; margin-bottom: 14px;
    }
    .eyebrow-logo {
      width: 22px; height: 22px; border-radius: 999px; background: #fff;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .eyebrow-logo img { width: 15px; height: 15px; object-fit: contain; }
    .placements-hero h1 {
      color: #fff; font-size: clamp(2rem, 3.5vw, 2.9rem); font-weight: 800; margin-bottom: 14px;
    }
    .p-sky {
      background: linear-gradient(90deg, #60a5fa 0%, #38bdf8 55%, #fbbf24 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    }
    .p-lead { color: #cbd5e1; font-size: 1rem; line-height: 1.62; margin: 0 0 24px; }
    .p-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .p-glass-btn {
      background: rgba(255, 255, 255, 0.1); color: #fff; border-color: rgba(255, 255, 255, 0.25);
    }
    .p-glass-btn:hover { background: rgba(255, 255, 255, 0.2); }
    .p-trust-line {
      display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.8rem; font-weight: 600; color: #bae6fd;
    }

    .p-bento {
      background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 22px; padding: 20px; display: grid; gap: 14px;
      box-shadow: 0 26px 56px -18px rgba(0, 0, 0, 0.5);
    }
    .p-bento-head {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 0.69rem; font-weight: 800; letter-spacing: 0.08em; color: #cbd5e1;
    }
    .p-live { display: inline-flex; align-items: center; gap: 6px; color: #86efac; }
    .p-live i { width: 7px; height: 7px; border-radius: 999px; background: #22c55e; display: inline-block; }
    .p-bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .p-stat {
      background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px; padding: 16px 14px; text-align: center;
    }
    .p-stat strong {
      display: block; font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.6rem; color: #fff; margin-bottom: 2px;
    }
    .p-stat span { font-size: 0.67rem; font-weight: 700; letter-spacing: 0.07em; color: #7dd3fc; }

    .mix-strip {
      background: rgba(4, 18, 48, 0.55); border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px; padding: 13px 14px; display: grid; gap: 8px;
    }
    .mix-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 0.72rem; color: #cbd5e1; }
    .mix-head strong { color: #fbbf24; }
    .mix-bar { display: flex; height: 8px; border-radius: 999px; overflow: hidden; gap: 2px; }
    .mix-seg { display: block; height: 100%; }
    .mix-non-tech { background: #3ca0f4; }
    .mix-tech { background: #025ce0; }
    .mix-switch { background: #10b981; }
    .mix-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 0.72rem; color: #e2e8f0; }
    .mix-legend span { display: inline-flex; align-items: center; gap: 5px; }
    .dot { width: 7px; height: 7px; border-radius: 999px; display: inline-block; }
    .dot--sky { background: #3ca0f4; }
    .dot--blue { background: #025ce0; }
    .dot--emerald { background: #10b981; }

    .stepper-rail {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; position: relative;
    }
    .step-node {
      padding: 18px; text-align: left; font-family: inherit; cursor: pointer;
      border-top: 3px solid #dbeafe; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .step-node:hover, .step-node.active {
      transform: translateY(-4px); border-top-color: #025ce0; box-shadow: var(--sc-shadow-md);
    }
    .step-node.completed { border-top-color: #3ca0f4; }
    .step-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .step-badge {
      display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 9px;
      background: var(--sc-primary-soft); color: #025ce0; font-weight: 800; font-size: 0.85rem;
    }
    .step-node.active .step-badge { background: linear-gradient(135deg, #04377f 0%, #025ce0 100%); color: #fff; }
    .step-tag { font-size: 0.68rem; font-weight: 800; color: var(--sc-slate-500); text-transform: uppercase; }
    .step-node h3 { font-size: 1rem; margin-bottom: 5px; }
    .step-node p { margin: 0; font-size: 0.84rem; color: var(--sc-slate-600); }

    .engine-workbench {
      display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 18px; align-items: stretch;
    }
    .stage-panel, .readiness-calc { padding: 22px; display: flex; flex-direction: column; gap: 14px; }
    .stage-panel { background: linear-gradient(145deg, #ffffff 0%, #eff6ff 100%); border-left: 4px solid #025ce0; }
    .readiness-calc { border-top: 4px solid #3ca0f4; }
    .spot-kicker {
      display: inline-block; font-size: 0.68rem; font-weight: 800;
      letter-spacing: 0.08em; color: #025ce0; margin-bottom: 4px;
    }
    .stage-panel h3, .calc-head h3 { font-size: 1.15rem; margin: 0; }
    .stage-desc { margin: 0; font-size: 0.9rem; color: var(--sc-slate-600); }
    .stage-checks { display: grid; gap: 7px; font-size: 0.85rem; font-weight: 600; color: var(--sc-navy); }
    .stage-cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: auto; padding-top: 6px; }
    .link-btn { font-weight: 700; font-size: 0.86rem; color: #025ce0; }

    .calc-controls { display: grid; gap: 10px; }
    .calc-controls label { display: grid; gap: 5px; }
    .calc-controls label > span { font-size: 0.76rem; font-weight: 700; color: var(--sc-slate-600); }
    .chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip-row button {
      border: 1px solid var(--sc-border); background: #f8fafc; color: var(--sc-slate-700);
      font-family: inherit; font-size: 0.76rem; font-weight: 700; padding: 6px 11px; border-radius: 8px; cursor: pointer;
    }
    .chip-row button.active { background: #04377f; border-color: #04377f; color: #fff; }
    .calc-result {
      background: #f8fafc; border: 1px solid var(--sc-border); border-radius: 14px;
      padding: 14px; display: grid; gap: 8px; margin-top: auto;
    }
    .score-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
    .score-head small { display: block; font-size: 0.7rem; color: var(--sc-slate-500); font-weight: 700; }
    .score-head strong { font-size: 1rem; color: var(--sc-navy); }
    .ctc-chip {
      font-size: 0.74rem; font-weight: 800; color: #059669; background: #ecfdf5;
      border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 999px;
    }
    .score-track { height: 8px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .score-fill { height: 100%; background: linear-gradient(90deg, #025ce0, #3ca0f4); border-radius: 999px; transition: width 0.25s ease; }
    .calc-advice { margin: 0; font-size: 0.82rem; color: var(--sc-slate-600); }
    .calc-cta { width: 100%; justify-content: center; }

    .header-flex {
      display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 22px;
    }
    .p-sub-compact { margin-bottom: 0; }
    .filter-toolbar { display: grid; gap: 8px; justify-items: end; }
    .drive-filters, .mode-filters { display: flex; flex-wrap: wrap; gap: 7px; }
    .pill-cnt {
      font-size: 0.68rem; font-weight: 800; background: rgba(15, 23, 42, 0.08);
      padding: 1px 6px; border-radius: 999px; margin-left: 4px;
    }
    .pill.active .pill-cnt { background: rgba(255, 255, 255, 0.22); }
    .m-chip {
      border: 1px solid var(--sc-border); background: #fff; color: var(--sc-slate-600);
      font-family: inherit; font-size: 0.74rem; font-weight: 700; padding: 5px 11px; border-radius: 999px; cursor: pointer;
    }
    .m-chip.active { background: #eff6ff; border-color: #3ca0f4; color: #025ce0; }

    .drives-grid, .stories-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .drive-card { padding: 20px; display: flex; flex-direction: column; gap: 12px; border-top: 3px solid #3ca0f4; }
    .drive-status-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .status-dot-chip {
      display: inline-flex; align-items: center; gap: 6px; font-size: 0.72rem; font-weight: 800; color: #059669;
    }
    .status-dot-chip i { width: 7px; height: 7px; border-radius: 999px; background: #10b981; display: inline-block; }
    .mode-tag {
      font-size: 0.7rem; font-weight: 700; color: #04377f; background: #eff6ff;
      padding: 3px 9px; border-radius: 999px;
    }
    .drive-head { display: flex; align-items: flex-start; gap: 14px; }
    .drive-head-info { flex: 1; min-width: 0; }
    .company-kicker { display: block; font-size: 0.76rem; font-weight: 700; color: #025ce0; margin-bottom: 2px; }
    .drive-head-info h3 { font-size: 1.08rem; margin-bottom: 6px; }
    .ctc-badge {
      display: inline-block; font-size: 0.75rem; font-weight: 800; color: #065f46;
      background: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 9px; border-radius: 999px;
    }
    .drive-meta-box {
      background: #f8fafc; border: 1px solid var(--sc-border); border-radius: 10px;
      padding: 10px 12px; display: grid; gap: 4px; font-size: 0.83rem; color: var(--sc-slate-600); flex: 1;
    }
    .drive-footer {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
      padding-top: 10px; border-top: 1px solid var(--sc-border);
    }
    .drive-date-txt { font-size: 0.77rem; font-weight: 700; color: var(--sc-slate-500); }
    .drive-apply-btn { padding: 8px 14px; font-size: 0.79rem; min-height: 36px; }
    .empty-drives { padding: 32px; text-align: center; display: grid; gap: 12px; justify-items: center; }

    .partners-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
    .partner-card {
      padding: 16px; display: flex; align-items: center; gap: 12px;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .partner-card:hover { transform: translateY(-3px); box-shadow: var(--sc-shadow-md); }
    .partner-meta { display: grid; gap: 2px; min-width: 0; }
    .partner-meta strong { font-size: 0.92rem; color: var(--sc-navy); }
    .partner-meta small { font-size: 0.74rem; color: var(--sc-slate-500); }
    .role-hint { font-size: 0.71rem; font-weight: 700; color: #025ce0; margin-top: 2px; }

    .story-card { padding: 20px; display: flex; flex-direction: column; gap: 12px; border-top: 3px solid #04377f; }
    .story-head { display: flex; align-items: center; gap: 10px; }
    .story-avatar {
      width: 40px; height: 40px; border-radius: 999px; flex-shrink: 0;
      background: linear-gradient(135deg, #04377f 0%, #3ca0f4 100%);
      color: #fff; font-weight: 800; display: grid; place-items: center;
    }
    .story-head strong { display: block; font-size: 0.95rem; }
    .story-head small { font-size: 0.75rem; color: var(--sc-slate-500); }
    .verified-rating {
      margin-left: auto; font-size: 0.76rem; font-weight: 800; color: #b45309;
      background: #fffbeb; border: 1px solid #fde68a; padding: 3px 9px; border-radius: 999px;
    }
    .transition-strip {
      display: grid; grid-template-columns: 1fr auto 1.3fr; gap: 10px; align-items: center;
      background: linear-gradient(90deg, #f8fafc 0%, #eff6ff 100%);
      border: 1px solid #dbeafe; border-radius: 12px; padding: 10px 12px;
    }
    .tr-col span { display: block; font-size: 0.64rem; font-weight: 800; letter-spacing: 0.06em; color: var(--sc-slate-500); }
    .tr-col strong { font-size: 0.8rem; color: var(--sc-navy); }
    .tr-col--after strong { color: #025ce0; }
    .tr-arrow { font-weight: 800; color: #3ca0f4; font-size: 1.05rem; }
    .quote { margin: 0; font-size: 0.89rem; color: var(--sc-slate-700); flex: 1; }
    .story-outcome {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
      padding-top: 10px; border-top: 1px solid var(--sc-border);
    }
    .company-tag { font-size: 0.78rem; font-weight: 800; color: var(--sc-navy); }
    .google-tag { font-size: 0.73rem; font-weight: 700; color: #059669; }

    .placed-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 18px; }
    .placed-card { padding: 20px; display: flex; flex-direction: column; gap: 14px; border-top: 3px solid #025ce0; }
    .placed-top { display: flex; align-items: center; gap: 12px; }
    .placed-photo, .placed-photo-fb { width: 56px; height: 56px; border-radius: 999px; object-fit: cover; flex-shrink: 0; border: 2px solid #dbeafe; }
    .placed-photo-fb { background: linear-gradient(135deg, #04377f 0%, #025ce0 100%); color: #fff; font-weight: 800; font-size: 1.2rem; display: grid; place-items: center; }
    .placed-identity { display: grid; gap: 2px; min-width: 0; }
    .placed-identity strong { font-size: 1rem; color: var(--sc-navy); }
    .placed-role { font-size: 0.82rem; font-weight: 700; color: #025ce0; }
    .placed-identity small { font-size: 0.74rem; color: var(--sc-slate-500); }
    .pkg-pill { margin-left: auto; font-size: 0.73rem; font-weight: 800; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
    .placed-quote { margin: 0; font-size: 0.86rem; color: var(--sc-slate-700); flex: 1; }
    .placed-company-bar { padding-top: 12px; border-top: 1px solid var(--sc-border); }
    .co-badge { display: flex; align-items: center; gap: 10px; }
    .co-logo-img { width: 42px; height: 42px; border-radius: 10px; object-fit: contain; background: #fff; border: 1px solid #e2e8f0; padding: 5px; flex-shrink: 0; }
    .co-badge small { display: block; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.06em; color: var(--sc-slate-500); }
    .co-badge strong { font-size: 0.9rem; color: var(--sc-navy); }

    .p-cta-band { padding-top: 56px; }
    .placement-desk-card {
      border-radius: 22px; padding: 30px; display: flex; flex-wrap: wrap;
      align-items: center; justify-content: space-between; gap: 22px;
    }
    .desk-brand-row {
      display: inline-flex; align-items: center; gap: 10px; font-size: 0.72rem;
      font-weight: 800; letter-spacing: 0.08em; color: #7dd3fc; margin-bottom: 10px;
    }
    .desk-logo-box {
      width: 34px; height: 34px; border-radius: 9px; background: #fff; display: grid; place-items: center;
    }
    .desk-logo-box img { width: 24px; height: 24px; object-fit: contain; }
    .desk-copy h2 { color: #fff; font-size: 1.5rem; margin-bottom: 6px; }
    .desk-copy p { margin: 0; color: #cbd5e1; max-width: 600px; font-size: 0.93rem; }
    .desk-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .transparency-note {
      margin-top: 18px; padding: 14px 18px; border-radius: 12px;
      background: #fff; border: 1px solid var(--sc-border); font-size: 0.82rem; color: var(--sc-slate-600);
    }

    @media (max-width: 1020px) {
      .p-hero-grid, .engine-workbench, .drives-grid, .stories-grid { grid-template-columns: 1fr; }
      .stepper-rail { grid-template-columns: repeat(2, 1fr); }
      .filter-toolbar { justify-items: start; }
    }
    @media (max-width: 560px) {
      .stepper-rail, .p-bento-grid, .transition-strip { grid-template-columns: 1fr; }
      .tr-arrow { display: none; }
    }
  `]
})
export class PlacementsComponent implements OnInit {
  private readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);

  readonly placements = signal<PlacementHighlights>({ partners: [], hiringDrives: [], testimonials: [], placedStudents: [] });
  readonly failedLogos = signal<Set<number>>(new Set());

  markLogoFailed(id: number): void {
    const next = new Set(this.failedLogos());
    next.add(id);
    this.failedLogos.set(next);
  }
  readonly activeStageNum = signal('01');
  readonly selectedDriveTrack = signal<TrackFilter>('ALL');
  readonly selectedDriveMode = signal<ModeFilter>('ALL');
  readonly selectedPartnerTier = signal<PartnerTierFilter>('ALL');
  readonly selectedStoryFilter = signal<TrackFilter>('ALL');

  // Interactive Readiness Estimator state
  readonly calcTrack = signal<'Data & AI' | 'SAP & Finance' | 'Digital Marketing'>('Data & AI');
  readonly calcBg = signal<'NON_TECH' | 'TECH' | 'PRO'>('NON_TECH');
  readonly calcProjects = signal<0 | 1 | 3>(1);

  readonly trackOptions: Array<{ key: 'Data & AI' | 'SAP & Finance' | 'Digital Marketing'; label: string }> = [
    { key: 'Data & AI', label: 'Data & AI' },
    { key: 'SAP & Finance', label: 'SAP & Finance' },
    { key: 'Digital Marketing', label: 'AI + Marketing' }
  ];

  readonly bgOptions: Array<{ key: 'NON_TECH' | 'TECH' | 'PRO'; label: string }> = [
    { key: 'NON_TECH', label: 'B.Com / BA / Fresher' },
    { key: 'TECH', label: 'B.Tech / BCA' },
    { key: 'PRO', label: 'Working Pro' }
  ];

  readonly prepStages = [
    {
      num: '01',
      tag: 'Weeks 1–12',
      title: 'Portfolio & Capstone Audit',
      summary: 'Publish verified Excel, SQL, Power BI, Python, SAP, or ad case studies.',
      deliverable: 'GitHub & Live Dashboard Portfolio',
      detail: 'Mentors grade every capstone project line by line before clearing your profile for partner hiring drives.',
      checklist: ['15+ real industry project scenarios', 'Clean GitHub & Power BI / Live Ad deck', 'Code & metric walkthrough review']
    },
    {
      num: '02',
      tag: 'Resume Lab',
      title: 'ATS Resume & LinkedIn Clinic',
      summary: 'Rewrite resumes to match corporate ATS keywords and recruiter filters.',
      deliverable: 'Role-Aligned ATS Resume & LinkedIn',
      detail: 'Noida career advisors rewrite project bullets around business impact so shortlists clear automated screening.',
      checklist: ['Role-tuned ATS keyword optimization', 'Recruiter-ready LinkedIn headline & banner', 'Naukri & portfolio profile live check']
    },
    {
      num: '03',
      tag: 'Interview Drill',
      title: 'Mock Technical & HR Panels',
      summary: 'Defend live dashboards, SQL queries, and case rounds with feedback.',
      deliverable: 'Mock Interview Scorecard',
      detail: 'Weekly classroom & online panel simulations eliminate interview hesitation and sharpen technical storytelling.',
      checklist: ['Timed SQL, Excel & case rounds', 'Technical mentor scorecard per round', 'Salary negotiation & HR prep']
    },
    {
      num: '04',
      tag: '45–60+ / Mo',
      title: 'Monthly Hiring Drives',
      summary: 'Interview across 45–60+ monthly openings with 500+ NCR partners.',
      deliverable: 'Direct Partner Shortlisting',
      detail: 'Appear for curated Noida Sector 62, Gurugram, Delhi, and hybrid/remote partner drives with 1-year post-course support.',
      checklist: ['45–60+ monthly hiring partner openings', 'Unlimited drive referrals for 1 full year', 'Offer letter & joining guidance']
    }
  ];

  readonly stageIndex = computed(() => this.prepStages.findIndex((s) => s.num === this.activeStageNum()));
  readonly activeStage = computed(() => this.prepStages[Math.max(0, this.stageIndex())]);

  readonly readinessPlan = computed(() => {
    const track = this.calcTrack();
    const bg = this.calcBg();
    const projects = this.calcProjects();

    const base = projects === 3 ? 82 : projects === 1 ? 64 : 44;
    const bgBonus = bg === 'PRO' ? 10 : bg === 'TECH' ? 7 : 4;
    const score = Math.min(96, base + bgBonus);

    const targetCtc =
      track === 'Data & AI'
        ? bg === 'PRO' ? '₹ 7.5 – 12.0 LPA' : '₹ 5.0 – 8.5 LPA'
        : track === 'SAP & Finance'
          ? bg === 'PRO' ? '₹ 6.5 – 10.5 LPA' : '₹ 4.5 – 7.8 LPA'
          : '₹ 4.2 – 7.2 LPA';

    const band = score >= 85 ? 'Drive-Ready Profile' : score >= 65 ? 'Near Drive-Ready' : 'Foundation Stage';
    const recommendation =
      projects === 0
        ? `Start by building 3 real ${track} capstones in Noida/Online labs—most ${bg === 'NON_TECH' ? 'B.Com/BA learners' : 'learners'} clear their first offer in 3–4 months.`
        : projects === 1
          ? `Add 2 end-to-end case studies + clear 2 mock technical panels to move into fast-track NCR shortlists.`
          : `Strong base! Book a free ATS resume audit & mock interview slot to enter this month's hiring pool.`;

    return { score, band, targetCtc, recommendation };
  });

  readonly driveFilterTabs: Array<{ key: TrackFilter; label: string }> = [
    { key: 'ALL', label: 'All Drives' },
    { key: 'DATA', label: 'Data & AI' },
    { key: 'MARKETING', label: 'Digital Marketing' },
    { key: 'ERP', label: 'SAP, Tally & Cloud' }
  ];

  readonly partnerTierTabs: Array<{ key: PartnerTierFilter; label: string }> = [
    { key: 'ALL', label: 'All Partners' },
    { key: 'CONSULTING', label: 'Consulting & Big 4' },
    { key: 'FINTECH', label: 'Product & FinTech' },
    { key: 'IT', label: 'Noida IT & Analytics' }
  ];

  readonly storyTabs: Array<{ key: TrackFilter; label: string }> = [
    { key: 'ALL', label: 'All Transitions' },
    { key: 'DATA', label: 'Data & AI' },
    { key: 'MARKETING', label: 'Marketing' },
    { key: 'ERP', label: 'SAP & Finance' }
  ];

  readonly filteredDrives = computed(() => {
    const track = this.selectedDriveTrack();
    const mode = this.selectedDriveMode();
    return this.placements().hiringDrives.filter((d) => {
      if (!this.matchesDriveTrack(d, track)) return false;
      if (mode === 'NOIDA') return /noida|delhi|gurugram/i.test(d.location);
      if (mode === 'REMOTE') return /hybrid|remote/i.test(d.location);
      return true;
    });
  });

  readonly filteredPartners = computed(() => {
    const tier = this.selectedPartnerTier();
    const list = this.placements().partners;
    if (tier === 'ALL') return list;
    if (tier === 'CONSULTING') return list.filter((p) => /deloitte|accenture|capgemini|infosys/i.test(p.name));
    if (tier === 'FINTECH') return list.filter((p) => /paytm|zomato|genpact/i.test(p.name));
    return list.filter((p) => /tcs|hcl|tech mahindra/i.test(p.name));
  });

  readonly filteredStories = computed(() => {
    const key = this.selectedStoryFilter();
    const list = this.placements().testimonials;
    if (key === 'ALL') return list;
    if (key === 'DATA') return list.filter((t) => /data|analytics|science|bi/i.test(t.courseTitle + t.placedRole));
    if (key === 'MARKETING') return list.filter((t) => /marketing|digital/i.test(t.courseTitle + t.placedRole));
    return list.filter((t) => /sap|tally|accounts|finance/i.test(t.courseTitle + t.placedRole));
  });

  countDrivesFor(track: TrackFilter): number {
    return this.placements().hiringDrives.filter((d) => this.matchesDriveTrack(d, track)).length;
  }

  driveModeLabel(d: HiringDrive): string {
    return /remote|hybrid/i.test(d.location) ? 'Hybrid / Remote' : 'Noida / NCR Walk-In';
  }

  partnerRoleHint(p: PartnerCompany): string {
    if (/deloitte|capgemini/i.test(p.name)) return 'Hiring: SAP FICO · BI Analysts';
    if (/paytm|zomato/i.test(p.name)) return 'Hiring: Data Analysts · Growth PPC';
    if (/genpact/i.test(p.name)) return 'Hiring: Finance Ops · MIS Reporting';
    return 'Hiring: Data, Cloud & Analyst Roles';
  }

  alumniBeforeRole(t: Testimonial): string {
    const txt = `${t.courseTitle} ${t.placedRole}`.toLowerCase();
    if (txt.includes('sap')) return 'B.Com Accounts Background';
    if (txt.includes('tally')) return 'Junior Tally Operator';
    if (txt.includes('marketing')) return 'BBA Graduate (Zero Ads Exp)';
    if (txt.includes('scientist')) return 'B.Sc / Python Beginner';
    if (txt.includes('bi &')) return 'Operations & Excel Exec';
    return 'Non-Tech Fresher Graduate';
  }

  private matchesDriveTrack(d: HiringDrive, track: TrackFilter): boolean {
    if (track === 'ALL') return true;
    const text = `${d.roleTitle} ${d.companyName} ${d.eligibility}`;
    if (track === 'DATA') return /data|analyst|ml|bi/i.test(text);
    if (track === 'MARKETING') return /marketing|ppc|seo|growth/i.test(text);
    return /sap|tally|finance|erp|aws|cloud/i.test(text);
  }

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Placements & Hiring Drives',
      'Explore SkillCure Academy placement preparation, 1,200+ alumni transitions, live Noida/NCR hiring drives, and Google reviews.',
      {
        canonicalPath: '/placements',
        keywords: 'SkillCure Academy Placements, Data Analytics Placement Noida, SAP FICO Hiring Drives Delhi NCR, Student Career Outcomes',
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema('/placements', 'Placements'),
        ],
      }
    );
    this.api.getPlacements().subscribe((d) => this.placements.set(d));
  }
}
