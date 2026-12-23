import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { EnquiryFormComponent } from '../enquiry-form/enquiry-form.component';

@Component({
  selector: 'app-enquiry-modal',
  standalone: true,
  imports: [CommonModule, EnquiryFormComponent],
  template: `
    @if (modal.isOpen()) {
      <div class="modal-backdrop" (click)="modal.close()" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-shell sc-card" (click)="$event.stopPropagation()">
          <!-- Left Executive Showcase Column -->
          <aside class="modal-aside">
            <div class="aside-top">
              <span class="aside-pill">FREE 1-ON-1 SESSION</span>
              <h2>Plan Your Tech Career with Confidence</h2>
              <p>Get exact syllabus PDFs, upcoming Noida &amp; Live Online timings, and placement drive details.</p>
            </div>

            <ul class="aside-perks">
              <li>
                <span class="perk-ico" aria-hidden="true">🎯</span>
                <div>
                  <strong>Role &amp; Syllabus Match</strong>
                  <small>Pick the right cohort for your background</small>
                </div>
              </li>
              <li>
                <span class="perk-ico" aria-hidden="true">💻</span>
                <div>
                  <strong>Live Free Demo Class</strong>
                  <small>Audit a real Noida Sector 2 or online lab</small>
                </div>
              </li>
              <li>
                <span class="perk-ico" aria-hidden="true">💳</span>
                <div>
                  <strong>0% EMI &amp; Scholarship Info</strong>
                  <small>Flexible monthly plans across all 13 courses</small>
                </div>
              </li>
            </ul>

            <div class="aside-trust">
              <strong>4.8 ★★★★★ · 164+ Google Reviews</strong>
              <span>Direct Helpdesk: +91 85953 85355</span>
            </div>
          </aside>

          <!-- Right Clean Interactive Form Column -->
          <div class="modal-main">
            <div class="modal-header">
              <div>
                <span class="form-kicker">INSTANT CALLBACK IN ~15 MINS</span>
                <h3 id="modal-title">{{ modal.modalTitle() }}</h3>
              </div>
              <button type="button" class="close-btn" (click)="modal.close()" aria-label="Close modal">✕</button>
            </div>

            <app-enquiry-form
              formId="modal"
              [preselectedCourseSlug]="modal.preselectedCourseSlug()"
              sourceCode="COURSE_DETAIL"
              [showRemarks]="true"
              submitLabel="Book My Free Session →"
            />
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(7, 23, 56, 0.64);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      overflow-y: auto;
      animation: backdropFade 0.2s ease-out;
    }
    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .modal-shell {
      width: 100%;
      max-width: 840px;
      display: grid;
      grid-template-columns: 0.85fr 1.15fr;
      overflow: hidden;
      border-radius: 22px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 32px 72px -18px rgba(7, 23, 56, 0.55);
      animation: modalPop 0.26s cubic-bezier(0.22, 1, 0.36, 1);
      margin: auto;
    }
    @keyframes modalPop {
      from { opacity: 0; transform: scale(0.95) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .modal-aside {
      background: radial-gradient(circle at 85% 15%, rgba(245, 158, 11, 0.2), transparent 45%),
        linear-gradient(155deg, #05112b 0%, #071738 52%, #0a2463 100%);
      color: #f8fafc;
      padding: 28px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }
    .aside-pill {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      border: 1px solid rgba(251, 191, 36, 0.3);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 12px;
    }
    .aside-top h2 {
      color: #fff;
      font-size: 1.38rem;
      line-height: 1.24;
      margin-bottom: 8px;
    }
    .aside-top p {
      margin: 0;
      font-size: 0.84rem;
      color: #cbd5e1;
      line-height: 1.5;
    }
    .aside-perks {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .aside-perks li {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .perk-ico {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.1);
      display: grid;
      place-items: center;
      font-size: 0.92rem;
      flex-shrink: 0;
    }
    .aside-perks strong {
      display: block;
      font-size: 0.84rem;
      color: #fff;
    }
    .aside-perks small {
      font-size: 0.74rem;
      color: #cbd5e1;
    }
    .aside-trust {
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .aside-trust strong {
      font-size: 0.78rem;
      color: #fbbf24;
    }
    .aside-trust span {
      font-size: 0.76rem;
      color: #cbd5e1;
    }
    .modal-main {
      background: #fff;
      padding: 24px 26px;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 14px;
    }
    .form-kicker {
      display: block;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
      margin-bottom: 3px;
    }
    .modal-header h3 {
      font-size: 1.24rem;
      font-weight: 800;
      color: var(--sc-navy);
    }
    .close-btn {
      background: #f1f5f9;
      border: 1px solid var(--sc-border);
      width: 34px;
      height: 34px;
      border-radius: 999px;
      cursor: pointer;
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--sc-slate-700);
      flex-shrink: 0;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .close-btn:hover {
      background: #e2e8f0;
      color: var(--sc-navy);
    }
    @media (max-width: 760px) {
      .modal-shell {
        grid-template-columns: 1fr;
        max-width: 480px;
      }
      .modal-aside {
        display: none;
      }
      .modal-main {
        padding: 22px 20px;
      }
    }
  `]
})
export class EnquiryModalComponent {
  readonly modal = inject(EnquiryModalService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.modal.isOpen()) this.modal.close();
  }
}
