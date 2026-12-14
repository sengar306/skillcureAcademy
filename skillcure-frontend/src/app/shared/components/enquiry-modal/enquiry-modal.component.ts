import { Component, inject } from '@angular/core';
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
        <div class="modal-card sc-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <span class="sc-eyebrow">Free 1-on-1 Session</span>
              <h3 id="modal-title">{{ modal.modalTitle() }}</h3>
            </div>
            <button type="button" class="close-btn" (click)="modal.close()" aria-label="Close modal">✕</button>
          </div>
          <app-enquiry-form
            formId="modal"
            [preselectedCourseSlug]="modal.preselectedCourseSlug()"
            sourceCode="COURSE_DETAIL"
            [showRemarks]="true"
          />
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(15, 23, 42, 0.58);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      animation: backdropFade 0.2s ease-out;
    }
    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .modal-card {
      width: 100%;
      max-width: 480px;
      padding: 26px;
      max-height: 92vh;
      overflow-y: auto;
      box-shadow: 0 24px 50px rgba(15, 23, 42, 0.25);
      animation: modalPop 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes modalPop {
      from { opacity: 0; transform: scale(0.94) translateY(14px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }
    .modal-header h3 {
      font-size: 1.3rem;
      font-weight: 800;
    }
    .close-btn {
      background: #f1f5f9;
      border: none;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      color: var(--sc-slate-700);
    }
    .close-btn:hover {
      background: #e2e8f0;
    }
  `]
})
export class EnquiryModalComponent {
  readonly modal = inject(EnquiryModalService);
}

