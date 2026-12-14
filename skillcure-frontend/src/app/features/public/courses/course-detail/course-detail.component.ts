import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PublicApiService } from '../../../../core/services/public-api.service';
import { SeoService } from '../../../../core/services/seo.service';
import { EnquiryFormComponent } from '../../../../shared/components/enquiry-form/enquiry-form.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { CourseDetail } from '../../../../shared/models/public.models';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, EnquiryFormComponent, ScrollRevealDirective],
  template: `
    @if (loading()) {
      <div class="sc-container sc-section">
        <p>Loading course syllabus...</p>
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
      <section class="sc-subpage-hero sc-grid-bg">
        <div class="sc-container hero-layout">
          <div class="hero-in">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a routerLink="/">Home</a> / <a routerLink="/courses">Courses</a> / <span>{{ c.title }}</span>
            </nav>
            <div class="hero-badges">
              <span class="sc-badge">{{ c.categoryName }}</span>
              <span class="sc-badge sc-badge--neutral">{{ c.level }}</span>
              <span class="sc-badge sc-badge--success">4.8 ★ (164 Google Reviews)</span>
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

            <div class="key-facts sc-card">
              <div><small>Duration</small><strong>{{ c.duration }}</strong></div>
              <div><small>Delivery Mode</small><strong>{{ c.deliveryMode }}</strong></div>
              <div>
                <small>Fee &amp; EMI</small>
                <strong>{{ c.publishedFee > 0 ? ('₹' + (c.publishedFee | number:'1.0-0')) : 'Enquire for Fee & EMI' }}</strong>
              </div>
              <div><small>Eligibility</small><strong>{{ c.eligibility }}</strong></div>
            </div>

            <div class="hero-cta-row">
              <a href="#course-curriculum" class="sc-btn sc-btn--primary">View Curriculum ↓</a>
              <button type="button" class="sc-btn sc-btn--outline" (click)="api.downloadBrochure(c)">
                Download Brochure ↓
              </button>
            </div>
          </div>

          <aside class="sc-card enquiry-box hero-in">
            <span class="sc-eyebrow">Free 1-on-1 Consultation</span>
            <h2>Enquire for {{ c.title }}</h2>
            <p>Speak with our Noida counsellor for batch dates, syllabus walkthrough, and EMI options.</p>
            <app-enquiry-form
              formId="course-detail"
              [preselectedCourseSlug]="c.slug"
              sourceCode="COURSE_DETAIL"
              [showRemarks]="true"
              submitLabel="Request Syllabus & Callback →"
            />
          </aside>
        </div>
      </section>

      <!-- Dark Navy Quick Highlights Strip -->
      <section class="highlight-strip">
        <div class="sc-container sc-impact-board" appScrollReveal>
          <div class="sc-impact-tile">
            <strong>{{ c.projectsCount || '15+' }}</strong>
            <span>REAL-WORLD PROJECTS</span>
          </div>
          <div class="sc-impact-tile">
            <strong>{{ c.classesInfo || c.duration }}</strong>
            <span>PRACTICAL TRAINING</span>
          </div>
          <div class="sc-impact-tile">
            <strong>1 Year</strong>
            <span>UNLIMITED BACKUP ACCESS</span>
          </div>
          <div class="sc-impact-tile">
            <strong>100%</strong>
            <span>INTERVIEW &amp; JOB SUPPORT</span>
          </div>
        </div>
      </section>

      <section class="sc-section sc-grid-bg">
        <div class="sc-container detail-grid">
          <div class="detail-main">
            <div class="detail-block sc-card" appScrollReveal>
              <span class="sc-eyebrow-line sc-eyebrow-line--left">PROGRAM OUTCOMES</span>
              <h2>What You Will Master</h2>
              <ul class="outcomes-list">
                @for (item of c.learningOutcomes; track item) {
                  <li><span>✓</span> {{ item }}</li>
                }
              </ul>
            </div>

            <div class="detail-block" id="course-curriculum" appScrollReveal>
              <span class="sc-eyebrow-line sc-eyebrow-line--left">SYLLABUS</span>
              <h2>Curriculum Modules &amp; Topics</h2>
              <div class="modules-list">
                @for (mod of c.modules; track mod.id) {
                  <div class="module-card sc-card">
                    <button
                      type="button"
                      class="module-header"
                      (click)="toggleModule(mod.id)"
                      [attr.aria-expanded]="openModuleId() === mod.id"
                    >
                      <div>
                        <span class="mod-num">Module {{ mod.moduleNumber }} · {{ mod.durationHours }} hrs</span>
                        <h3>{{ mod.title }}</h3>
                      </div>
                      <span class="mod-toggle">{{ openModuleId() === mod.id ? '−' : '+' }}</span>
                    </button>
                    @if (openModuleId() === mod.id) {
                      <div class="module-body">
                        <p>{{ mod.summary }}</p>
                        <ul>
                          @for (topic of mod.topics; track topic) {
                            <li>{{ topic }}</li>
                          }
                        </ul>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>

            <div class="two-col-blocks" appScrollReveal>
              <div class="detail-block sc-card">
                <h3>Projects &amp; Practical Work</h3>
                <p>{{ c.projectsSummary }}</p>
              </div>
              <div class="detail-block sc-card">
                <h3>Certification &amp; Support</h3>
                <p>{{ c.certificationDetails }}</p>
              </div>
            </div>

            @if (c.upcomingBatches.length > 0) {
              <div class="detail-block sc-card" appScrollReveal>
                <h3>Upcoming Batches</h3>
                <div class="batch-rows">
                  @for (b of c.upcomingBatches; track b.batchCode) {
                    <div class="batch-row">
                      <div>
                        <strong>{{ b.batchName }} ({{ b.batchCode }})</strong>
                        <p>{{ b.scheduleText }} · {{ b.centreName }}</p>
                      </div>
                      <div class="batch-right">
                        <span class="sc-badge sc-badge--success">{{ b.seatsRemaining }} seats left</span>
                        <small>Starts {{ b.startDate | date:'mediumDate' }}</small>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            @if (c.faqs.length > 0) {
              <div class="detail-block sc-card" appScrollReveal>
                <h3>Frequently Asked Questions</h3>
                @for (faq of c.faqs; track faq.id) {
                  <div class="course-faq">
                    <strong>{{ faq.question }}</strong>
                    <p>{{ faq.answer }}</p>
                  </div>
                }
              </div>
            }
          </div>

          <aside class="detail-sidebar">
            @if (c.trainer) {
              <div class="sc-card trainer-card" appScrollReveal>
                <span class="sc-eyebrow">Lead Mentor</span>
                <div class="trainer-avatar">{{ c.trainer.fullName.charAt(0) }}</div>
                <h3>{{ c.trainer.fullName }}</h3>
                <p class="trainer-headline">{{ c.trainer.headline }}</p>
                <p class="trainer-bio">{{ c.trainer.bio }}</p>
                <div class="trainer-meta">
                  <span><strong>Experience:</strong> {{ c.trainer.experienceYears }}+ Years</span>
                  <span><strong>Focus:</strong> {{ c.trainer.specialization }}</span>
                </div>
              </div>
            }
          </aside>
        </div>
      </section>
    }
  `,
  styles: [`
    .hero-in {
      animation: fadeSlide 0.6s ease both;
    }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .hero-layout {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 36px;
      align-items: start;
    }
    .breadcrumb {
      font-size: 0.85rem;
      color: var(--sc-slate-500);
      margin-bottom: 14px;
    }
    .breadcrumb a:hover {
      color: var(--sc-primary);
    }
    .hero-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 14px;
    }
    .hero-overview {
      color: var(--sc-slate-600);
      font-size: 1.03rem;
      margin: 0 0 18px;
    }
    .hero-stack {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 20px;
    }
    .hero-stack span {
      background: #fff;
      border: 1px solid var(--sc-border);
      padding: 5px 11px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--sc-slate-700);
    }
    .key-facts {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      padding: 18px;
      margin-bottom: 22px;
    }
    .key-facts small {
      display: block;
      font-size: 0.75rem;
      color: var(--sc-slate-500);
    }
    .key-facts strong {
      font-size: 0.92rem;
    }
    .hero-cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .enquiry-box {
      padding: 26px;
      box-shadow: var(--sc-shadow-lg);
    }
    .enquiry-box h2 {
      font-size: 1.25rem;
      margin-bottom: 6px;
    }
    .enquiry-box p {
      margin: 0 0 16px;
      font-size: 0.88rem;
      color: var(--sc-slate-600);
    }
    .highlight-strip {
      padding: 36px 0 10px;
      background: #fff;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1.35fr 0.65fr;
      gap: 32px;
      align-items: start;
    }
    .detail-main {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .detail-block {
      padding: 26px;
      box-shadow: var(--sc-shadow-sm);
    }
    .detail-block h2,
    .detail-block h3 {
      margin-bottom: 14px;
    }
    .outcomes-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      font-size: 0.93rem;
      color: var(--sc-slate-700);
    }
    .outcomes-list li {
      display: flex;
      gap: 8px;
      align-items: flex-start;
    }
    .outcomes-list span {
      color: var(--sc-primary);
      font-weight: 800;
    }
    .modules-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .module-header {
      width: 100%;
      background: #fff;
      border: none;
      padding: 18px 20px;
      text-align: left;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      font-family: inherit;
    }
    .mod-num {
      display: block;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--sc-primary);
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .module-header h3 {
      margin: 0;
      font-size: 1.05rem;
    }
    .mod-toggle {
      color: var(--sc-primary);
      font-size: 1.25rem;
      font-weight: 700;
    }
    .module-body {
      padding: 12px 20px 18px;
      border-top: 1px solid var(--sc-border);
      font-size: 0.92rem;
      color: var(--sc-slate-600);
      animation: modSlide 0.24s ease-out;
    }
    @keyframes modSlide {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .module-body ul {
      margin: 8px 0 0;
      padding-left: 20px;
    }
    .two-col-blocks {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }
    .batch-rows {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .batch-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: var(--sc-surface-muted);
      border: 1px solid var(--sc-border);
    }
    .batch-row p {
      margin: 4px 0 0;
      font-size: 0.85rem;
      color: var(--sc-slate-600);
    }
    .batch-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }
    .course-faq {
      padding: 12px 0;
      border-bottom: 1px solid var(--sc-border);
    }
    .course-faq:last-child {
      border-bottom: none;
    }
    .course-faq p {
      margin: 6px 0 0;
      font-size: 0.9rem;
      color: var(--sc-slate-600);
    }
    .trainer-card {
      padding: 26px;
      position: sticky;
      top: 96px;
      box-shadow: var(--sc-shadow-md);
    }
    .trainer-avatar {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
      color: #fff;
      font-weight: 800;
      font-size: 1.2rem;
      display: grid;
      place-items: center;
      margin-bottom: 12px;
    }
    .trainer-headline {
      color: var(--sc-primary);
      font-weight: 600;
      font-size: 0.9rem;
      margin: 4px 0 10px;
    }
    .trainer-bio {
      font-size: 0.9rem;
      color: var(--sc-slate-600);
      margin: 0 0 14px;
    }
    .trainer-meta {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.85rem;
      color: var(--sc-slate-700);
    }
    .empty-box {
      padding: 40px;
      text-align: center;
    }
    @media (max-width: 980px) {
      .hero-layout,
      .detail-grid,
      .two-col-blocks,
      .outcomes-list,
      .key-facts {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CourseDetailComponent implements OnInit {
  readonly api = inject(PublicApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly loading = signal(true);
  readonly course = signal<CourseDetail | null>(null);
  readonly openModuleId = signal<number | null>(null);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.loading.set(true);
      this.api.getCourseBySlug(slug).subscribe((detail) => {
        this.course.set(detail);
        this.loading.set(false);
        if (detail) {
          this.openModuleId.set(detail.modules[0]?.id ?? null);
          this.seo.updatePageMeta(detail.title, detail.shortDescription);
        }
      });
    });
  }

  toggleModule(id: number): void {
    this.openModuleId.set(this.openModuleId() === id ? null : id);
  }
}
