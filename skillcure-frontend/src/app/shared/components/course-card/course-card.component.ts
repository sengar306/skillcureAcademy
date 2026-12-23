import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CourseSummary } from '../../models/public.models';
import { PublicApiService } from '../../../core/services/public-api.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { CourseCompareService } from '../../../core/services/course-compare.service';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article
      class="prog-card"
      [class.prog-card--flagship]="isFlagship"
      [attr.data-theme]="course.cardTheme || 'blue'"
    >
      <div class="prog-header">
        <div class="prog-head-left">
          <div class="prog-icon" aria-hidden="true">
            @switch (iconKind) {
              @case ('sparkles') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              }
              @case ('nodes') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/>
                  <path d="M8.2 7.2 15.8 7.2M7.3 8.2l3.4 7.5M16.7 8.2l-3.4 7.5"/>
                </svg>
              }
              @case ('trend') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-6"/>
                </svg>
              }
              @case ('finance') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>
                </svg>
              }
              @case ('chip') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4"/>
                </svg>
              }
              @case ('growth') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m3 11 18-6-6 18-3-7-9-5Z"/>
                </svg>
              }
              @case ('design') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/>
                </svg>
              }
              @case ('cloud') {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.3 9.5a3.5 3.5 0 0 1 .2 9.5Z"/>
                </svg>
              }
              @default {
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              }
            }
          </div>
          <div class="head-meta">
            <span class="cat-tag">{{ isFlagship ? '★ Flagship Cohort' : course.categoryName }}</span>
            <small>{{ course.level }}</small>
          </div>
        </div>

        <div class="head-right">
          <button
            type="button"
            class="compare-toggle"
            [class.active]="compare.isSelected(course.slug)"
            (click)="compare.toggle(course)"
          >
            {{ compare.isSelected(course.slug) ? '✓ Compared' : '+ Compare' }}
          </button>
          <span class="duration-pill">{{ course.duration }}</span>
        </div>
      </div>

      <div class="prog-body">
        <h3>
          <a [routerLink]="['/courses', course.slug]">{{ course.title }}</a>
        </h3>
        <p class="prog-mode">{{ course.deliveryMode }}</p>

        <!-- Interactive Card View Switcher -->
        <div class="card-tabs" role="tablist" aria-label="Program view">
          <button
            type="button"
            [class.active]="cardView() === 'overview'"
            (click)="cardView.set('overview')"
          >
            Overview &amp; Tools
          </button>
          <button
            type="button"
            [class.active]="cardView() === 'outcomes'"
            (click)="cardView.set('outcomes')"
          >
            Career Outcomes
          </button>
        </div>

        @if (cardView() === 'overview') {
          @if (showDescription) {
            <p class="prog-desc">{{ course.shortDescription }}</p>
          }

          <div class="stack-pills">
            @for (tool of visibleTools; track tool) {
              <span>{{ tool }}</span>
            }
            @if (hasExtraTools) {
              <button
                type="button"
                class="stack-more"
                (click)="showAllTools.set(!showAllTools())"
                [attr.aria-expanded]="showAllTools()"
              >
                {{ showAllTools() ? 'Show less' : '+' + extraToolsCount + ' more' }}
              </button>
            }
          </div>

          <div class="prog-metrics">
            <div>
              <strong>{{ course.projectsCount || '10+' }}</strong>
              <small>PROJECTS</small>
            </div>
            <div>
              <strong>{{ course.classesInfo || course.duration }}</strong>
              <small>TRAINING</small>
            </div>
            <div>
              <strong>{{ course.nextBatchDate || 'Monthly' }}</strong>
              <small>COHORT</small>
            </div>
          </div>
        } @else {
          <div class="outcomes-panel">
            <div class="roles-label">Target Job Roles</div>
            <div class="roles-list">
              @for (role of careerRoles; track role) {
                <span>{{ role }}</span>
              }
            </div>
            <ul class="outcome-bullets">
              <li>✓ Live practitioner sessions &amp; 1-year backup access</li>
              <li>✓ Real capstone defense &amp; mock HR/tech interviews</li>
              <li>✓ Verified certificate &amp; 45–60+ monthly hiring drives</li>
            </ul>
          </div>
        }

        <div class="prog-outcome-row">
          <div class="prog-outcome">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
            </svg>
            <span>{{ course.ribbonText || '100% Job Assistance' }}</span>
          </div>
          <button
            type="button"
            class="demo-quick-btn"
            (click)="modal.open(course.slug, 'Free Demo: ' + course.title)"
          >
            Free Demo ↗
          </button>
        </div>

        <div class="prog-actions">
          <button type="button" class="sc-btn sc-btn--outline prog-btn" (click)="api.downloadBrochure(course)">
            Syllabus ↓
          </button>
          <a [routerLink]="['/courses', course.slug]" class="sc-btn sc-btn--primary prog-btn">
            Explore Program →
          </a>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host {
      display: flex;
      min-width: 0;
    }
    .prog-card {
      width: 100%;
      min-width: 0;
      border: 1px solid var(--sc-border);
      border-top: 3.5px solid #1d4ed8;
      border-radius: 18px;
      overflow: hidden;
      background: #fff;
      display: flex;
      flex-direction: column;
      box-shadow: var(--sc-shadow-sm);
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
    }
    .prog-card[data-theme='purple'] { border-top-color: #6d28d9; }
    .prog-card[data-theme='green'] { border-top-color: #059669; }
    .prog-card--flagship { border-top-color: #f59e0b; }
    .prog-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-lg);
      border-color: #93c5fd;
    }
    .prog-header {
      padding: 15px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: radial-gradient(circle at 92% 10%, rgba(29, 78, 216, 0.08), transparent 55%), #fbfdff;
      border-bottom: 1px solid var(--sc-border);
    }
    .prog-card--flagship .prog-header {
      background: linear-gradient(135deg, #071738 0%, #0a2463 100%);
      border-bottom-color: rgba(255, 255, 255, 0.12);
      color: #fff;
    }
    .prog-head-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .prog-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      background: #eff6ff;
      color: #1d4ed8;
      flex-shrink: 0;
    }
    .prog-card[data-theme='purple'] .prog-icon { background: #f3e8ff; color: #6d28d9; }
    .prog-card[data-theme='green'] .prog-icon { background: #ecfdf5; color: #059669; }
    .prog-card--flagship .prog-icon { background: rgba(251, 191, 36, 0.16); color: #fbbf24; }
    .head-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .cat-tag {
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--sc-navy);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .prog-card--flagship .cat-tag { color: #fbbf24; }
    .head-meta small {
      font-size: 0.7rem;
      color: var(--sc-slate-500);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .prog-card--flagship .head-meta small { color: #cbd5e1; }
    .head-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .compare-toggle {
      border: 1px solid var(--sc-border);
      background: #fff;
      color: var(--sc-slate-600);
      font-family: inherit;
      font-size: 0.68rem;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .compare-toggle:hover,
    .compare-toggle.active {
      border-color: var(--sc-primary);
      background: var(--sc-primary);
      color: #fff;
    }
    .prog-card--flagship .compare-toggle {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.25);
      color: #e2e8f0;
    }
    .prog-card--flagship .compare-toggle.active {
      background: #f59e0b;
      border-color: #f59e0b;
      color: #071738;
    }
    .duration-pill {
      font-size: 0.73rem;
      font-weight: 700;
      background: #f1f5f9;
      padding: 4px 10px;
      border-radius: 999px;
      color: var(--sc-navy);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .prog-card--flagship .duration-pill {
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
    }
    .prog-body {
      padding: 16px 18px 18px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .prog-body h3 {
      font-size: 1.12rem;
      font-weight: 800;
      line-height: 1.28;
      margin-bottom: 3px;
    }
    .prog-body h3 a:hover { color: var(--sc-primary); }
    .prog-mode {
      margin: 0 0 12px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--sc-slate-500);
    }
    .card-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      background: #f1f5f9;
      padding: 3px;
      border-radius: 10px;
      margin-bottom: 12px;
    }
    .card-tabs button {
      border: none;
      background: transparent;
      padding: 6px 8px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--sc-slate-600);
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .card-tabs button.active {
      background: #fff;
      color: var(--sc-navy);
      box-shadow: var(--sc-shadow-sm);
    }
    .prog-desc {
      margin: 0 0 12px;
      font-size: 0.84rem;
      color: var(--sc-slate-600);
      line-height: 1.48;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .stack-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 14px;
      flex: 1;
      align-content: flex-start;
    }
    .stack-pills span {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 7px;
      border: 1px solid var(--sc-border);
      background: #f8fafc;
      color: var(--sc-slate-700);
    }
    .stack-pills .stack-more {
      font-family: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 7px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: var(--sc-primary);
      cursor: pointer;
    }
    .prog-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: #f8fafc;
      border: 1px solid var(--sc-border);
      border-radius: 11px;
      padding: 9px 4px;
      margin-bottom: 12px;
      text-align: center;
    }
    .prog-metrics > div {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 0 4px;
      border-right: 1px solid var(--sc-border);
    }
    .prog-metrics > div:last-child { border-right: none; }
    .prog-metrics strong { font-size: 0.78rem; font-weight: 800; color: var(--sc-navy); }
    .prog-metrics small { font-size: 0.6rem; font-weight: 700; color: var(--sc-slate-500); letter-spacing: 0.04em; }
    .outcomes-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 9px;
      margin-bottom: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #f8fafc;
      border: 1px solid var(--sc-border);
    }
    .roles-label {
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--sc-primary);
    }
    .roles-list {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .roles-list span {
      font-size: 0.71rem;
      font-weight: 700;
      background: #eff6ff;
      color: var(--sc-navy);
      padding: 3px 8px;
      border-radius: 999px;
    }
    .outcome-bullets {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 0.76rem;
      color: var(--sc-slate-700);
    }
    .prog-outcome-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 11px;
    }
    .prog-outcome {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 9px;
      border-radius: 8px;
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      background: #eff6ff;
      color: #0a2463;
      min-width: 0;
      overflow: hidden;
    }
    .prog-outcome span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .demo-quick-btn {
      flex-shrink: 0;
      border: 1px solid #fde68a;
      background: #fffbeb;
      color: #b45309;
      font-family: inherit;
      font-size: 0.71rem;
      font-weight: 800;
      padding: 6px 9px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
    }
    .demo-quick-btn:hover { background: #fef3c7; }
    .prog-actions {
      display: grid;
      grid-template-columns: 0.9fr 1.35fr;
      gap: 9px;
    }
    .prog-btn {
      padding: 9px 10px;
      font-size: 0.81rem;
      min-height: 40px;
    }
  `]
})
export class CourseCardComponent {
  readonly api = inject(PublicApiService);
  readonly modal = inject(EnquiryModalService);
  readonly compare = inject(CourseCompareService);
  @Input({ required: true }) course!: CourseSummary;
  @Input() showDescription = true;

  readonly showAllTools = signal(false);
  readonly cardView = signal<'overview' | 'outcomes'>('overview');

  get isFlagship(): boolean {
    return this.course?.slug === 'data-analytics';
  }

  get visibleTools(): string[] {
    const tools = this.course.techStack?.length ? this.course.techStack : [this.course.categoryName, this.course.level];
    return this.showAllTools() ? tools : tools.slice(0, 4);
  }

  get hasExtraTools(): boolean {
    return (this.course.techStack?.length ?? 0) > 4;
  }

  get extraToolsCount(): number {
    const tools = this.course.techStack ?? [];
    return tools.length > 4 ? tools.length - 4 : 0;
  }

  get careerRoles(): string[] {
    const slug = (this.course?.slug || '').toLowerCase();
    if (slug.includes('data-analytics')) return ['Data Analyst', 'BI Developer', 'SQL & MIS Analyst'];
    if (slug.includes('data-science')) return ['Data Scientist', 'ML Associate', 'Gen-AI Analyst'];
    if (slug.includes('business-analytics')) return ['Business Analyst', 'Power BI Lead', 'Operations Analyst'];
    if (slug.includes('financial')) return ['Financial Analyst', 'FP&A Executive', 'MIS Specialist'];
    if (slug.includes('machine-learning')) return ['ML Engineer', 'NLP Specialist', 'Applied AI Developer'];
    if (slug.includes('marketing')) return ['Performance Marketer', 'SEO Strategist', 'Growth Manager'];
    if (slug.includes('design') || slug.includes('video')) return ['Visual Designer', 'UI Creative Lead', 'Motion Editor'];
    if (slug.includes('sap')) return ['SAP Functional Consultant', 'ERP Executive', 'Process Analyst'];
    if (slug.includes('tally')) return ['Accounts Executive', 'GST Tax Lead', 'MIS Officer'];
    if (slug.includes('aws')) return ['AWS Cloud Associate', 'Cloud Ops Engineer', 'DevOps Trainee'];
    return ['Corporate Executive', 'Client Advisor', 'Team Coordinator'];
  }

  get iconKind(): string {
    const slug = (this.course?.slug || '').toLowerCase();
    if (slug.includes('data-analytics')) return 'sparkles';
    if (slug.includes('data-science')) return 'nodes';
    if (slug.includes('business-analytics')) return 'trend';
    if (slug.includes('financial') || slug.includes('sap') || slug.includes('tally')) return 'finance';
    if (slug.includes('machine-learning')) return 'chip';
    if (slug.includes('marketing')) return 'growth';
    if (slug.includes('design') || slug.includes('video')) return 'design';
    if (slug.includes('aws') || slug.includes('cloud')) return 'cloud';
    return 'cap';
  }
}
