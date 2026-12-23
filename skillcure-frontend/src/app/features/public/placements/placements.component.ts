import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { Tilt3dDirective } from '../../../shared/directives/tilt-3d.directive';
import { PartnerLogoComponent } from '../../../shared/components/partner-logo/partner-logo.component';
import { PlacementHighlights } from '../../../shared/models/public.models';

@Component({
  selector: 'app-placements',
  standalone: true,
  imports: [CommonModule, ScrollRevealDirective, CountUpDirective, Tilt3dDirective, PartnerLogoComponent],
  template: `
    <!-- 1. EXECUTIVE DARK CAREER OUTCOMES HERO -->
    <section class="placements-hero sc-section--dark">
      <div class="sc-container p-hero-grid">
        <div class="hero-in">
          <span class="p-eyebrow">PLACEMENT CELL · 45–60+ MONTHLY HIRING DRIVES</span>
          <h1>
            Structured Career Prep &amp; <span class="p-amber">Verified Tech Offers</span>
          </h1>
          <p class="p-lead">
            From your 15+ portfolio capstones to ATS resume clinics and real mock interview panels, SkillCure Academy supports learners across Noida &amp; Live Online for a full year after completion.
          </p>
          <div class="p-hero-actions">
            <button type="button" class="sc-btn sc-btn--accent" (click)="modal.open('', 'Placement Readiness Enquiry')">
              Book Placement Counselling →
            </button>
            <a href="#hiring-drives" class="sc-btn p-glass-btn">Explore Hiring Drives ↓</a>
          </div>
          <div class="p-trust-line">
            <span>✓ 1-Year Post-Course Job Support</span>
            <span>✓ 4.8 ★ Across 164 Google Reviews</span>
          </div>
        </div>

        <div class="p-bento" appTilt3d [maxTilt]="3">
          <div class="p-bento-head">
            <span>VERIFIED PLACEMENT METRICS</span>
            <span class="p-live">● NOIDA &amp; NCR</span>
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
        </div>
      </div>
    </section>

    <!-- 2. INTERACTIVE PLACEMENT ENGINE -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">OUR PLACEMENT ENGINE</span>
          <h2 class="sc-section-title">How SkillCure Prepares You for Interviews</h2>
          <p class="sc-section-subtitle centered-sub">
            Click any placement readiness stage to see the exact deliverables mentors verify before referring you.
          </p>
        </div>

        <div class="process-grid">
          @for (stage of prepStages; track stage.num) {
            <button
              type="button"
              class="sc-card proc-card"
              [class.active]="activeStageNum() === stage.num"
              (click)="activeStageNum.set(stage.num)"
            >
              <span class="step-badge">{{ stage.num }}</span>
              <h3>{{ stage.title }}</h3>
              <p>{{ stage.summary }}</p>
            </button>
          }
        </div>

        <div class="stage-spotlight sc-card">
          <div>
            <span class="spot-kicker">STAGE {{ activeStage().num }} DELIVERABLE</span>
            <h3>{{ activeStage().title }} — {{ activeStage().deliverable }}</h3>
            <p>{{ activeStage().detail }}</p>
          </div>
          <button
            type="button"
            class="sc-btn sc-btn--primary"
            (click)="modal.open('', 'Placement Stage Enquiry: ' + activeStage().title)"
          >
            Check Readiness →
          </button>
        </div>
      </div>
    </section>

    <!-- 3. INTERACTIVE HIRING DRIVES -->
    <section class="sc-section sc-grid-bg" id="hiring-drives">
      <div class="sc-container">
        <div class="header-flex" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">ACTIVE OPPORTUNITIES</span>
            <h2 class="sc-section-title">Upcoming Hiring Drive Tracks</h2>
            <p class="sc-section-subtitle p-sub-compact">
              Curated partner hiring tracks open to learners who complete project &amp; mock panel clearances.
            </p>
          </div>
          <div class="drive-filters">
            @for (tab of driveFilterTabs; track tab.key) {
              <button
                type="button"
                class="pill"
                [class.active]="selectedDriveTrack() === tab.key"
                (click)="selectedDriveTrack.set(tab.key)"
              >
                {{ tab.label }}
              </button>
            }
          </div>
        </div>

        <div class="drives-grid">
          @for (drive of filteredDrives(); track drive.id; let idx = $index) {
            <article class="drive-card sc-card" appScrollReveal [revealDelay]="idx * 65">
              <div class="drive-head">
                <div class="cal-tile" aria-hidden="true">
                  <span class="cal-month">{{ drive.driveDate | date:'MMM' }}</span>
                  <strong class="cal-day">{{ drive.driveDate | date:'dd' }}</strong>
                </div>
                <div class="drive-head-info">
                  <div class="drive-badges">
                    <span class="sc-badge">{{ drive.companyName }}</span>
                    <span class="sc-badge sc-badge--success">{{ drive.ctcRange }}</span>
                  </div>
                  <h3>{{ drive.roleTitle }}</h3>
                </div>
              </div>

              <div class="drive-details">
                <span><strong>📍 Location:</strong> {{ drive.location }}</span>
                <span><strong>✓ Eligibility:</strong> {{ drive.eligibility }}</span>
              </div>

              <div class="drive-footer">
                <span class="drive-date-txt">Tentative: {{ drive.driveDate | date:'mediumDate' }}</span>
                <button
                  type="button"
                  class="sc-btn sc-btn--primary drive-apply-btn"
                  (click)="modal.open('', 'Apply / Enquiry: ' + drive.roleTitle)"
                >
                  Apply / Enquire →
                </button>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 4. PARTNER NETWORK + ALUMNI STORIES -->
    <section class="sc-section">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">PARTNER NETWORK &amp; OUTCOMES</span>
          <h2 class="sc-section-title">500+ Hiring Network &amp; Verified Alumni Stories</h2>
        </div>

        <div class="partners-grid" appScrollReveal [revealDelay]="60">
          @for (partner of placements().partners; track partner.id) {
            <div class="partner-box sc-card">
              <app-partner-logo [name]="partner.name" [logoText]="partner.logoText" />
              <strong>{{ partner.logoText }}</strong>
              <small>{{ partner.industry }}</small>
            </div>
          }
        </div>

        <div class="stories-bar">
          <h3>Alumni Transitions &amp; Google Reviews (4.8 ★)</h3>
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
            <article class="story-card sc-card" appScrollReveal [revealDelay]="idx * 55">
              <div class="story-head">
                <div class="story-avatar">{{ t.studentName.charAt(0) }}</div>
                <div>
                  <strong>{{ t.studentName }}</strong>
                  <small>{{ t.courseTitle }}</small>
                </div>
                <span class="stars" aria-label="5 out of 5 stars">★★★★★</span>
              </div>
              <p class="quote">“{{ t.quote }}”</p>
              <div class="story-outcome">
                <span class="sc-badge">{{ t.placedRole }}</span>
                <small>{{ t.companyName }}</small>
              </div>
            </article>
          }
        </div>

        <p class="transparency-note">
          4.8 ★ Google Rating across 164 reviews. SkillCure Academy provides 1 year of post-course placement assistance, mock interviews, and regular hiring drives; final offers depend on assessment readiness and employer selection.
        </p>
      </div>
    </section>
  `,
  styles: [`
    .placements-hero { padding: 56px 0 64px; }
    .hero-in { animation: fadeSlide 0.55s ease both; }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .p-hero-grid {
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 42px;
      align-items: center;
    }
    .p-eyebrow {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .placements-hero h1 {
      color: #fff;
      font-size: clamp(2rem, 3.6vw, 2.95rem);
      font-weight: 800;
      margin-bottom: 14px;
    }
    .p-amber { color: #fbbf24; }
    .p-lead {
      color: #cbd5e1;
      font-size: 1.02rem;
      line-height: 1.62;
      margin: 0 0 24px;
    }
    .p-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .p-glass-btn {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      border-color: rgba(255, 255, 255, 0.25);
    }
    .p-glass-btn:hover { background: rgba(255, 255, 255, 0.2); }
    .p-trust-line {
      display: flex; flex-wrap: wrap; gap: 16px;
      font-size: 0.82rem; font-weight: 600; color: #93c5fd;
    }
    .p-bento {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 22px;
      padding: 22px;
      box-shadow: 0 26px 56px -18px rgba(0, 0, 0, 0.48);
    }
    .p-bento-head {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; color: #cbd5e1;
      margin-bottom: 14px;
    }
    .p-live { color: #86efac; }
    .p-bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .p-stat {
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      padding: 20px 16px;
      text-align: center;
    }
    .p-stat strong {
      display: block;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.7rem;
      color: #fbbf24;
      margin-bottom: 3px;
    }
    .p-stat span {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      color: #e2e8f0;
    }

    .process-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
    }
    .proc-card {
      padding: 22px;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      border-top: 3px solid #dbeafe;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .proc-card:hover,
    .proc-card.active {
      transform: translateY(-4px);
      border-top-color: #f59e0b;
      box-shadow: var(--sc-shadow-md);
    }
    .step-badge {
      display: inline-grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      font-weight: 800;
      margin-bottom: 10px;
    }
    .proc-card.active .step-badge {
      background: var(--sc-primary);
      color: #fff;
    }
    .proc-card h3 { font-size: 1.04rem; margin-bottom: 6px; }
    .proc-card p { margin: 0; font-size: 0.87rem; color: var(--sc-slate-600); }
    .stage-spotlight {
      margin-top: 18px;
      padding: 20px 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .spot-kicker {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
    }
    .stage-spotlight h3 { font-size: 1.08rem; margin: 3px 0 4px; }
    .stage-spotlight p { margin: 0; font-size: 0.88rem; color: var(--sc-slate-600); max-width: 700px; }

    .header-flex {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 22px;
    }
    .p-sub-compact { margin-bottom: 0; }
    .drive-filters { display: flex; flex-wrap: wrap; gap: 7px; }
    .drives-grid,
    .stories-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .drive-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      border-top: 3.5px solid #1d4ed8;
    }
    .drive-head { display: flex; align-items: flex-start; gap: 14px; }
    .drive-head-info { flex: 1; min-width: 0; }
    .drive-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
    .drive-head-info h3 { font-size: 1.12rem; }
    .drive-details {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.88rem;
      color: var(--sc-slate-600);
      flex: 1;
    }
    .drive-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid var(--sc-border);
    }
    .drive-date-txt { font-size: 0.78rem; font-weight: 700; color: var(--sc-slate-500); }
    .drive-apply-btn { padding: 8px 14px; font-size: 0.8rem; min-height: 36px; }

    .partners-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 14px;
      margin: 12px 0 36px;
    }
    .partner-box {
      padding: 18px 12px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .partner-box:hover {
      transform: translateY(-3px);
      box-shadow: var(--sc-shadow-md);
    }
    .partner-box strong { font-size: 0.84rem; color: var(--sc-deep-blue); }
    .partner-box small { font-size: 0.72rem; color: var(--sc-slate-500); }

    .stories-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }
    .story-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .story-head { display: flex; align-items: center; gap: 10px; }
    .story-avatar {
      width: 40px; height: 40px; border-radius: 999px; flex-shrink: 0;
      background: linear-gradient(135deg, #0a2463 0%, #1d4ed8 100%);
      color: #fff; font-weight: 800; display: grid; place-items: center;
    }
    .story-head strong { display: block; font-size: 0.94rem; }
    .story-head small { font-size: 0.76rem; color: var(--sc-slate-500); }
    .stars { margin-left: auto; color: #f59e0b; font-size: 0.88rem; }
    .quote { margin: 0; font-size: 0.9rem; color: var(--sc-slate-700); flex: 1; }
    .story-outcome {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--sc-border);
    }
    .story-outcome small { font-size: 0.76rem; font-weight: 600; color: var(--sc-slate-500); }

    .transparency-note {
      margin-top: 28px;
      padding: 16px 20px;
      border-radius: 12px;
      background: var(--sc-surface-muted);
      border: 1px solid var(--sc-border);
      font-size: 0.85rem;
      color: var(--sc-slate-600);
    }
    @media (max-width: 1020px) {
      .p-hero-grid, .drives-grid, .stories-grid { grid-template-columns: 1fr; }
      .process-grid, .partners-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 540px) {
      .process-grid, .partners-grid, .p-bento-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class PlacementsComponent implements OnInit {
  private readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);

  readonly placements = signal<PlacementHighlights>({ partners: [], hiringDrives: [], testimonials: [] });
  readonly activeStageNum = signal('01');
  readonly selectedDriveTrack = signal('ALL');
  readonly selectedStoryFilter = signal('ALL');

  readonly prepStages = [
    {
      num: '01',
      title: 'Portfolio & Capstone Audit',
      summary: 'Publish verified Excel, SQL, Power BI, Python, SAP, or ad case studies.',
      deliverable: 'GitHub & Live Dashboard Portfolio',
      detail: 'Mentors grade every capstone project before marking your profile drive-ready so recruiters see practical proof of execution.'
    },
    {
      num: '02',
      title: 'ATS Resume & LinkedIn Clinic',
      summary: 'Rewrite resumes to match corporate ATS keywords and recruiter filters.',
      deliverable: 'Role-Aligned ATS Resume & LinkedIn',
      detail: 'Optimize project bullet metrics, tech keywords, and LinkedIn headlines alongside Noida career advisors.'
    },
    {
      num: '03',
      title: 'Mock Technical & HR Panels',
      summary: 'Defend live dashboards, SQL queries, and case rounds with feedback.',
      deliverable: 'Mock Interview Scorecard',
      detail: 'Weekly presentation drills and timed technical + HR mock rounds build clarity before real hiring interviews.'
    },
    {
      num: '04',
      title: 'Monthly Hiring Drives',
      summary: 'Interview across 45–60+ monthly openings with 500+ NCR partners.',
      deliverable: 'Direct Partner Shortlisting',
      detail: 'Track active NCR, hybrid, and remote roles across Data, AI Marketing, SAP S/4HANA, and Finance.'
    }
  ];

  readonly activeStage = computed(
    () => this.prepStages.find((s) => s.num === this.activeStageNum()) ?? this.prepStages[0]
  );

  readonly driveFilterTabs = [
    { key: 'ALL', label: 'All Drives' },
    { key: 'DATA', label: 'Data & AI' },
    { key: 'MARKETING', label: 'Digital Marketing' },
    { key: 'ERP', label: 'SAP & Tally' }
  ];

  readonly storyTabs = [
    { key: 'ALL', label: 'All Stories' },
    { key: 'DATA', label: 'Data & AI' },
    { key: 'MARKETING', label: 'Marketing' },
    { key: 'ERP', label: 'SAP & Finance' }
  ];

  readonly filteredDrives = computed(() => {
    const key = this.selectedDriveTrack();
    const list = this.placements().hiringDrives;
    if (key === 'ALL') return list;
    if (key === 'DATA') return list.filter((d) => /data|analyst|ml/i.test(d.roleTitle + d.companyName));
    if (key === 'MARKETING') return list.filter((d) => /marketing|ppc|seo/i.test(d.roleTitle + d.eligibility));
    return list.filter((d) => /sap|tally|finance|erp/i.test(d.roleTitle + d.companyName));
  });

  readonly filteredStories = computed(() => {
    const key = this.selectedStoryFilter();
    const list = this.placements().testimonials;
    if (key === 'ALL') return list;
    if (key === 'DATA') return list.filter((t) => /data|analytics|science|bi/i.test(t.courseTitle + t.placedRole));
    if (key === 'MARKETING') return list.filter((t) => /marketing|digital/i.test(t.courseTitle + t.placedRole));
    return list.filter((t) => /sap|tally|accounts|finance/i.test(t.courseTitle + t.placedRole));
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Placements & Hiring Drives',
      'Explore SkillCure Academy placement preparation, 1,200+ alumni outcomes, upcoming hiring drives, and Google reviews.',
      {
        canonicalPath: '/placements',
        keywords: 'SkillCure Academy Placements, Data Analytics Placement Noida, Software Engineering Hiring Drives Delhi NCR, Student Reviews',
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema('/placements', 'Placements'),
        ],
      }
    );
    this.api.getPlacements().subscribe((d) => this.placements.set(d));
  }
}
