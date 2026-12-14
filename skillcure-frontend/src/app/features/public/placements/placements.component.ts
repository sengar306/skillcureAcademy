import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { PlacementHighlights } from '../../../shared/models/public.models';

@Component({
  selector: 'app-placements',
  standalone: true,
  imports: [CommonModule, ScrollRevealDirective, CountUpDirective],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container hero-in">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">PLACEMENT SUPPORT &amp; MONTHLY HIRING DRIVES</span>
        <h1>
          Structured Career Readiness &amp; <span class="sc-gradient-text">45–60+ Monthly Hiring Drives</span>
        </h1>
        <p>
          We prepare learners through 15+ real-world projects, presentation sessions, ATS resume workshops, and mock interview panels with 100% interview &amp; placement assistance.
        </p>
      </div>
    </section>

    <section class="impact-strip">
      <div class="sc-container sc-impact-board" appScrollReveal>
        <div class="sc-impact-tile">
          <strong [appCountUp]="1200" suffix="+">1,200+</strong>
          <span>STUDENTS PLACED</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="6.5" [decimals]="1" prefix="₹ " suffix=" LPA">₹ 6.5 LPA</strong>
          <span>AVERAGE PACKAGE</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="12" prefix="₹ " suffix=" LPA">₹ 12 LPA</strong>
          <span>HIGHEST PACKAGE</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="500" suffix="+">500+</strong>
          <span>PARTNER COMPANIES</span>
        </div>
      </div>
    </section>

    <section class="sc-section">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">OUR PLACEMENT PROCESS</span>
          <h2 class="sc-section-title">How SkillCure Prepares You for Interviews</h2>
        </div>

        <div class="process-grid">
          <div class="sc-card proc-card" appScrollReveal [revealDelay]="40">
            <span class="step-badge">01</span>
            <h3>Portfolio &amp; Project Audit</h3>
            <p>Publish clean Excel, SQL, Power BI, Python, SAP, or campaign case studies verified by mentors.</p>
          </div>
          <div class="sc-card proc-card" appScrollReveal [revealDelay]="100">
            <span class="step-badge">02</span>
            <h3>Resume &amp; LinkedIn Clinic</h3>
            <p>Tailor role-specific resumes aligned with recruiter ATS keywords and hiring manager expectations.</p>
          </div>
          <div class="sc-card proc-card" appScrollReveal [revealDelay]="160">
            <span class="step-badge">03</span>
            <h3>Mock Technical &amp; HR Rounds</h3>
            <p>Practice live presentations, SQL/case drills, and behavioral interviews with actionable scorecards.</p>
          </div>
          <div class="sc-card proc-card" appScrollReveal [revealDelay]="220">
            <span class="step-badge">04</span>
            <h3>Hiring Drives</h3>
            <p>Apply to curated job opportunities and 45–60+ monthly hiring drives with partner companies.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section sc-grid-bg" id="hiring-drives">
      <div class="sc-container">
        <div class="header-flex" appScrollReveal>
          <div>
            <span class="sc-eyebrow-line sc-eyebrow-line--left">ACTIVE OPPORTUNITIES</span>
            <h2 class="sc-section-title">Upcoming Hiring Drive Tracks</h2>
            <p class="sc-section-subtitle">
              Sample partner hiring tracks open to SkillCure Academy learners who complete project &amp; mock interview readiness.
            </p>
          </div>
          <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open('', 'Placement Readiness Enquiry')">
            Enquire About Placement Support →
          </button>
        </div>

        <div class="drives-grid">
          @for (drive of placements().hiringDrives; track drive.id; let idx = $index) {
            <article class="drive-card sc-card" appScrollReveal [revealDelay]="idx * 70">
              <div class="drive-top">
                <span class="sc-badge">{{ drive.companyName }}</span>
                <span class="sc-badge sc-badge--success">{{ drive.ctcRange }}</span>
              </div>
              <h3>{{ drive.roleTitle }}</h3>
              <p><strong>Location:</strong> {{ drive.location }}</p>
              <p><strong>Eligibility:</strong> {{ drive.eligibility }}</p>
              <p><strong>Tentative Drive Date:</strong> {{ drive.driveDate | date:'mediumDate' }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="sc-section">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">PARTNER NETWORK &amp; GOOGLE REVIEWS</span>
          <h2 class="sc-section-title">Hiring Domains &amp; Student Reviews (4.8 ★)</h2>
        </div>

        <div class="partners-grid" appScrollReveal [revealDelay]="60">
          @for (partner of placements().partners; track partner.id) {
            <div class="partner-box sc-card">
              <strong>{{ partner.logoText }}</strong>
              <span>{{ partner.name }}</span>
              <small>{{ partner.industry }}</small>
            </div>
          }
        </div>

        <div class="stories-grid">
          @for (t of placements().testimonials; track t.id; let idx = $index) {
            <article class="story-card sc-card" appScrollReveal [revealDelay]="idx * 60">
              <div class="stars">★★★★★</div>
              <p class="quote">“{{ t.quote }}”</p>
              <div class="story-footer">
                <strong>{{ t.studentName }}</strong>
                <span>{{ t.placedRole }}</span>
                <small>{{ t.courseTitle }}</small>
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
    .hero-in {
      animation: fadeSlide 0.6s ease both;
    }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .impact-strip {
      padding: 40px 0 8px;
      background: #fff;
    }
    .process-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
    }
    .proc-card {
      padding: 24px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .proc-card:hover,
    .drive-card:hover,
    .story-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .step-badge {
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
      font-weight: 800;
      margin-bottom: 12px;
    }
    .proc-card h3 {
      font-size: 1.06rem;
      margin-bottom: 8px;
    }
    .proc-card p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--sc-slate-600);
    }
    .header-flex {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 18px;
    }
    .drives-grid,
    .stories-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .drive-card,
    .story-card {
      padding: 24px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .drive-top {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .drive-card h3 {
      margin-bottom: 10px;
    }
    .drive-card p {
      margin: 0 0 6px;
      font-size: 0.9rem;
      color: var(--sc-slate-600);
    }
    .partners-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 14px;
      margin-bottom: 28px;
    }
    .partner-box {
      padding: 16px 12px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .partner-box strong {
      font-size: 0.84rem;
      color: var(--sc-deep-blue);
    }
    .partner-box span {
      font-size: 0.82rem;
      font-weight: 600;
    }
    .partner-box small {
      font-size: 0.72rem;
      color: var(--sc-slate-500);
    }
    .stars {
      color: #f59e0b;
      margin-bottom: 8px;
    }
    .quote {
      margin: 0 0 14px;
      color: var(--sc-slate-700);
    }
    .story-footer {
      display: flex;
      flex-direction: column;
      font-size: 0.88rem;
    }
    .story-footer span {
      color: var(--sc-primary);
      font-weight: 600;
    }
    .story-footer small {
      color: var(--sc-slate-500);
    }
    .transparency-note {
      margin-top: 28px;
      padding: 16px 20px;
      border-radius: 12px;
      background: var(--sc-surface-muted);
      border: 1px solid var(--sc-border);
      font-size: 0.86rem;
      color: var(--sc-slate-600);
    }
    @media (max-width: 980px) {
      .process-grid,
      .partners-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .drives-grid,
      .stories-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PlacementsComponent implements OnInit {
  private readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);

  readonly placements = signal<PlacementHighlights>({ partners: [], hiringDrives: [], testimonials: [] });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Placements & Hiring Drives',
      'Explore SkillCure Academy placement preparation, 1,200+ alumni outcomes, upcoming hiring drives, and Google reviews.'
    );
    this.api.getPlacements().subscribe((d) => this.placements.set(d));
  }
}
