import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CourseCompareService } from '../../../core/services/course-compare.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';

@Component({
  selector: 'app-course-compare-dock',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (compare.count() > 0 && !compare.drawerOpen()) {
      <aside class="compare-dock" aria-label="Course comparison bar">
        <div class="dock-chips">
          <span class="dock-badge">Compare ({{ compare.count() }}/3)</span>
          @for (c of compare.selectedCourses(); track c.slug) {
            <span class="dock-chip">
              <span>{{ c.title }}</span>
              <button type="button" (click)="compare.remove(c.slug)" [attr.aria-label]="'Remove ' + c.title">✕</button>
            </span>
          }
        </div>
        <div class="dock-actions">
          <button type="button" class="dock-clear" (click)="compare.clear()">Clear</button>
          <button type="button" class="sc-btn sc-btn--accent dock-btn" (click)="compare.openDrawer()">
            Compare Side-by-Side →
          </button>
        </div>
      </aside>
    }

    @if (compare.drawerOpen() && compare.count() > 0) {
      <div class="compare-backdrop" (click)="compare.closeDrawer()">
        <div
          class="compare-modal sc-card"
          role="dialog"
          aria-modal="true"
          aria-label="Side-by-side program comparison"
          (click)="$event.stopPropagation()"
        >
          <div class="modal-head">
            <div>
              <span class="modal-eyebrow">INTERACTIVE PROGRAM COMPARISON</span>
              <h2>Compare SkillCure Cohorts Side-by-Side</h2>
            </div>
            <button type="button" class="modal-close" (click)="compare.closeDrawer()" aria-label="Close comparison">✕</button>
          </div>

          <div class="compare-scroll">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <th>
                      <div class="th-title">{{ c.title }}</div>
                      <button type="button" class="th-remove" (click)="compare.remove(c.slug)">Remove</button>
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Domain</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.categoryName }}</td>
                  }
                </tr>
                <tr>
                  <td>Duration</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td><strong>{{ c.duration }}</strong></td>
                  }
                </tr>
                <tr>
                  <td>Classes / Training</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.classesInfo || c.duration }}</td>
                  }
                </tr>
                <tr>
                  <td>Real Projects</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.projectsCount || '10+' }} Capstones</td>
                  }
                </tr>
                <tr>
                  <td>Delivery Mode</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.deliveryMode }}</td>
                  }
                </tr>
                <tr>
                  <td>Skill Level</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.level }}</td>
                  }
                </tr>
                <tr>
                  <td>Next Cohort</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>{{ c.nextBatchDate || 'Monthly' }}</td>
                  }
                </tr>
                <tr>
                  <td>Core Tools</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>
                      <div class="table-tools">
                        @for (t of (c.techStack || []).slice(0, 4); track t) {
                          <span>{{ t }}</span>
                        }
                      </div>
                    </td>
                  }
                </tr>
                <tr>
                  <td>Career Support</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td class="support-cell">{{ c.ribbonText || '100% Job Assistance' }}</td>
                  }
                </tr>
                <tr>
                  <td>Action</td>
                  @for (c of compare.selectedCourses(); track c.slug) {
                    <td>
                      <div class="table-actions">
                        <a [routerLink]="['/courses', c.slug]" class="sc-btn sc-btn--primary tbl-btn" (click)="compare.closeDrawer()">
                          Syllabus →
                        </a>
                        <button type="button" class="sc-btn sc-btn--outline tbl-btn" (click)="bookDemo(c.slug, c.title)">
                          Free Demo
                        </button>
                      </div>
                    </td>
                  }
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .compare-dock {
      position: fixed;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%);
      z-index: 950;
      width: min(860px, calc(100vw - 32px));
      background: #071738;
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 16px;
      padding: 12px 16px;
      box-shadow: 0 22px 50px -12px rgba(7, 23, 56, 0.55);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      animation: dockSlide 0.22s ease-out;
    }
    @keyframes dockSlide {
      from { opacity: 0; transform: translate(-50%, 16px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }
    .dock-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      flex: 1;
    }
    .dock-badge {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      padding: 4px 10px;
      border-radius: 999px;
    }
    .dock-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 4px 9px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
    }
    .dock-chip button {
      border: none;
      background: transparent;
      color: #cbd5e1;
      cursor: pointer;
      font-size: 0.72rem;
      padding: 0 2px;
    }
    .dock-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .dock-clear {
      border: none;
      background: transparent;
      color: #94a3b8;
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }
    .dock-btn {
      padding: 8px 14px;
      font-size: 0.8rem;
      min-height: 36px;
    }
    .compare-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1100;
      background: rgba(7, 23, 56, 0.62);
      backdrop-filter: blur(4px);
      display: grid;
      place-items: center;
      padding: 20px;
    }
    .compare-modal {
      width: min(960px, 100%);
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      padding: 24px;
      border-radius: 20px;
      box-shadow: 0 32px 70px -16px rgba(7, 23, 56, 0.45);
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }
    .modal-eyebrow {
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
    }
    .modal-head h2 {
      font-size: 1.35rem;
      margin-top: 2px;
    }
    .modal-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid var(--sc-border);
      background: #f8fafc;
      color: var(--sc-navy);
      font-weight: 700;
      cursor: pointer;
    }
    .compare-scroll {
      overflow: auto;
    }
    .compare-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 620px;
      font-size: 0.86rem;
    }
    .compare-table th,
    .compare-table td {
      padding: 11px 12px;
      border-bottom: 1px solid var(--sc-border);
      text-align: left;
      vertical-align: top;
    }
    .compare-table th {
      background: #f8fafc;
      color: var(--sc-navy);
      font-weight: 800;
    }
    .compare-table td:first-child {
      font-weight: 700;
      color: var(--sc-slate-600);
      width: 150px;
    }
    .th-title {
      font-size: 0.94rem;
      margin-bottom: 4px;
    }
    .th-remove {
      border: none;
      background: transparent;
      color: #dc2626;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0;
      cursor: pointer;
    }
    .table-tools {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .table-tools span {
      font-size: 0.72rem;
      background: #eff6ff;
      color: var(--sc-navy);
      padding: 2px 7px;
      border-radius: 6px;
      font-weight: 600;
    }
    .support-cell {
      color: #059669;
      font-weight: 700;
      font-size: 0.78rem;
    }
    .table-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tbl-btn {
      padding: 6px 10px;
      font-size: 0.76rem;
      min-height: 34px;
    }
  `]
})
export class CourseCompareDockComponent {
  readonly compare = inject(CourseCompareService);
  private readonly modal = inject(EnquiryModalService);

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.compare.drawerOpen()) this.compare.closeDrawer();
  }

  bookDemo(slug: string, title: string): void {
    this.compare.closeDrawer();
    this.modal.open(slug, 'Free Demo: ' + title);
  }
}
