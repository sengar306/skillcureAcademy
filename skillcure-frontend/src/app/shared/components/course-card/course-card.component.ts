import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CourseSummary } from '../../models/public.models';
import { PublicApiService } from '../../../core/services/public-api.service';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="prog-card" [attr.data-theme]="course.cardTheme || 'blue'">
      <div class="prog-header">
        <div class="prog-icon" aria-hidden="true">
          {{ course.categorySlug === 'data-ai' ? '📊' : course.categorySlug === 'digital-creative' ? '🚀' : course.categorySlug === 'sap-accounting' ? '💼' : course.categorySlug === 'cloud-engineering' ? '☁️' : '🎯' }}
        </div>
        <span class="duration-pill">🕒 {{ course.duration }}</span>
      </div>

      <div class="prog-body">
        <h3>
          <a [routerLink]="['/courses', course.slug]">{{ course.title }}</a>
        </h3>
        <p class="prog-mode">{{ course.deliveryMode }} · {{ course.level }}</p>

        @if (showDescription) {
          <p class="prog-desc">{{ course.shortDescription }}</p>
        }

        <div class="stack-label">Tech Stack &amp; Tools</div>
        <div class="stack-pills">
          @for (tool of (course.techStack || [course.categoryName, course.level]); track tool) {
            <span>{{ tool }}</span>
          }
        </div>

        <div class="prog-metrics">
          <div>
            <span class="m-icon">📄</span>
            <strong>{{ course.projectsCount || '10+' }}</strong>
            <small>PROJECTS</small>
          </div>
          <div>
            <span class="m-icon">🎓</span>
            <strong>{{ course.classesInfo || course.duration }}</strong>
            <small>TRAINING</small>
          </div>
          <div>
            <span class="m-icon">📅</span>
            <strong>{{ course.nextBatchDate || 'Monthly' }}</strong>
            <small>NEXT BATCH</small>
          </div>
        </div>

        <div class="prog-actions">
          <button type="button" class="sc-btn sc-btn--outline prog-btn" (click)="api.downloadBrochure(course)">
            Brochure ↓
          </button>
          <a [routerLink]="['/courses', course.slug]" class="sc-btn sc-btn--primary prog-btn">
            View Program ›
          </a>
        </div>
      </div>

      <div class="prog-ribbon">
        {{ course.ribbonText || '100% JOB ASSISTANCE' }}
      </div>
    </article>
  `,
  styles: [`
    :host {
      display: flex;
    }
    .prog-card {
      width: 100%;
      border: 1px solid var(--sc-border);
      border-radius: 16px;
      overflow: hidden;
      background: #fff;
      display: flex;
      flex-direction: column;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease;
    }
    .prog-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--sc-shadow-lg);
      border-color: #cbd5e1;
    }
    .prog-card:hover .prog-icon {
      transform: scale(1.12) rotate(-4deg);
    }
    .prog-header {
      padding: 16px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .prog-card[data-theme='purple'] .prog-header {
      background: linear-gradient(135deg, #ede9fe 0%, #f5f3ff 100%);
    }
    .prog-card[data-theme='blue'] .prog-header {
      background: linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%);
    }
    .prog-card[data-theme='green'] .prog-header {
      background: linear-gradient(135deg, #d1fae5 0%, #ecfdf5 100%);
    }
    .prog-icon {
      width: 40px;
      height: 40px;
      border-radius: 11px;
      display: grid;
      place-items: center;
      font-size: 1.15rem;
      background: #fff;
      box-shadow: var(--sc-shadow-sm);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .duration-pill {
      font-size: 0.76rem;
      font-weight: 700;
      background: #fff;
      padding: 5px 11px;
      border-radius: 999px;
      color: var(--sc-navy);
      box-shadow: var(--sc-shadow-sm);
    }
    .prog-body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .prog-body h3 {
      font-size: 1.16rem;
      font-weight: 800;
      margin-bottom: 4px;
    }
    .prog-body h3 a:hover {
      color: var(--sc-primary);
    }
    .prog-mode {
      margin: 0 0 10px;
      font-size: 0.81rem;
      color: var(--sc-slate-500);
    }
    .prog-desc {
      margin: 0 0 12px;
      font-size: 0.86rem;
      color: var(--sc-slate-600);
      line-height: 1.5;
    }
    .stack-label {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--sc-slate-500);
      margin-bottom: 8px;
    }
    .stack-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 16px;
      flex: 1;
      align-content: flex-start;
    }
    .stack-pills span {
      font-size: 0.74rem;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 7px;
      border: 1px solid var(--sc-border);
      background: #f8fafc;
      color: var(--sc-slate-700);
    }
    .prog-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid var(--sc-border);
      border-bottom: 1px solid var(--sc-border);
      padding: 12px 0;
      margin-bottom: 14px;
      text-align: center;
    }
    .prog-metrics > div {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 4px;
      border-right: 1px solid var(--sc-border);
    }
    .prog-metrics > div:last-child {
      border-right: none;
    }
    .m-icon {
      font-size: 0.9rem;
      margin-bottom: 2px;
    }
    .prog-metrics strong {
      font-size: 0.8rem;
      color: var(--sc-navy);
    }
    .prog-metrics small {
      font-size: 0.64rem;
      font-weight: 700;
      color: var(--sc-slate-500);
      letter-spacing: 0.04em;
    }
    .prog-actions {
      display: grid;
      grid-template-columns: 1fr 1.25fr;
      gap: 9px;
    }
    .prog-btn {
      padding: 9px 10px;
      font-size: 0.83rem;
      min-height: 40px;
    }
    .prog-ribbon {
      text-align: center;
      padding: 7px 10px;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #fff;
      background: #0b3b75;
    }
    .prog-card[data-theme='purple'] .prog-ribbon {
      background: #5b21b6;
    }
    .prog-card[data-theme='green'] .prog-ribbon {
      background: #065f46;
    }
  `]
})
export class CourseCardComponent {
  readonly api = inject(PublicApiService);
  @Input({ required: true }) course!: CourseSummary;
  @Input() showDescription = false;
}

