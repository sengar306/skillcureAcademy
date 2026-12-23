import { Component, Input, OnChanges, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicApiService } from '../../../core/services/public-api.service';
import { CourseSummary } from '../../models/public.models';

@Component({
  selector: 'app-enquiry-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="enquiry-form" novalidate>
      @if (submitSuccess()) {
        <div class="success-card" role="status">
          <div class="success-ico" aria-hidden="true">✓</div>
          <div>
            <strong>Request Received!</strong>
            <p>{{ submitMessage() }}</p>
            <div class="success-actions">
              <a href="tel:+918595385355">Call +91 85953 85355</a>
              <button type="button" (click)="submitSuccess.set(false)">Send Another Query</button>
            </div>
          </div>
        </div>
      }
      @if (submitError()) {
        <div class="sc-alert sc-alert--error" role="alert">
          {{ submitError() }}
        </div>
      }

      <div class="sc-form-group compact-group">
        <label for="enquiry-name-{{ formId }}">Full Name *</label>
        <input
          id="enquiry-name-{{ formId }}"
          type="text"
          class="sc-input fancy-input"
          formControlName="fullName"
          placeholder="e.g., Aarav Sharma"
        />
        @if (isInvalid('fullName')) {
          <span class="sc-field-error">Please enter your full name (min 2 characters).</span>
        }
      </div>

      <div class="form-row-2">
        <div class="sc-form-group compact-group">
          <label for="enquiry-phone-{{ formId }}">Phone / WhatsApp *</label>
          <input
            id="enquiry-phone-{{ formId }}"
            type="tel"
            class="sc-input fancy-input"
            formControlName="phone"
            placeholder="+91 98765 43210"
          />
          @if (isInvalid('phone')) {
            <span class="sc-field-error">Enter a valid 8–20 digit number.</span>
          }
        </div>

        <div class="sc-form-group compact-group">
          <label for="enquiry-email-{{ formId }}">Email Address</label>
          <input
            id="enquiry-email-{{ formId }}"
            type="email"
            class="sc-input fancy-input"
            formControlName="email"
            placeholder="you@example.com"
          />
          @if (isInvalid('email')) {
            <span class="sc-field-error">Enter a valid email address.</span>
          }
        </div>
      </div>

      <div class="sc-form-group compact-group">
        <label for="enquiry-course-{{ formId }}">Interested Course</label>
        <select id="enquiry-course-{{ formId }}" class="sc-select fancy-input" formControlName="courseSlug">
          <option value="">General Career Counselling (Help me choose)</option>
          @for (course of courses(); track course.slug) {
            <option [value]="course.slug">{{ course.title }} ({{ course.duration }})</option>
          }
        </select>
      </div>

      @if (showRemarks) {
        <div class="sc-form-group compact-group">
          <div class="label-row">
            <label for="enquiry-remarks-{{ formId }}">Questions or Preferred Mode</label>
            <span class="label-hint">Tap a quick tag</span>
          </div>
          <div class="quick-tags">
            @for (tag of quickTags; track tag) {
              <button
                type="button"
                class="q-tag"
                [class.active]="hasTag(tag)"
                (click)="toggleQuickTag(tag)"
              >
                {{ tag }}
              </button>
            }
          </div>
          <input
            id="enquiry-remarks-{{ formId }}"
            type="text"
            class="sc-input fancy-input"
            formControlName="remarks"
            placeholder="Weekday morning, weekend hybrid, or fee query..."
          />
        </div>
      }

      <label class="consent-check">
        <input type="checkbox" formControlName="consentStatus" />
        <span>
          I authorize SkillCure Academy to contact me via phone, email, or WhatsApp regarding courses and counselling.
        </span>
      </label>
      @if (isInvalid('consentStatus')) {
        <span class="sc-field-error">Consent is required so our counsellor can reach you.</span>
      }

      <button type="submit" class="sc-btn sc-btn--primary submit-btn" [disabled]="submitting()">
        {{ submitting() ? 'Submitting Request...' : submitLabel }}
      </button>
    </form>
  `,
  styles: [`
    .enquiry-form {
      display: flex;
      flex-direction: column;
    }
    .compact-group {
      margin-bottom: 11px;
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 11px;
    }
    .fancy-input {
      background: #f8fafc;
      border-color: #cbd5e1;
      border-radius: 11px;
      padding: 10px 12px;
      font-size: 0.9rem;
    }
    .fancy-input:focus {
      background: #ffffff;
    }
    .label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .label-hint {
      font-size: 0.7rem;
      font-weight: 600;
      color: var(--sc-slate-500);
    }
    .quick-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 6px;
    }
    .q-tag {
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--sc-slate-700);
      font-family: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.14s ease;
    }
    .q-tag:hover,
    .q-tag.active {
      border-color: var(--sc-primary);
      background: var(--sc-primary-soft);
      color: var(--sc-primary);
    }
    .consent-check {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 0.76rem;
      line-height: 1.4;
      color: var(--sc-slate-600);
      background: #f8fafc;
      border: 1px solid var(--sc-border);
      border-radius: 10px;
      padding: 9px 11px;
      margin: 2px 0 12px;
      cursor: pointer;
    }
    .consent-check input {
      margin-top: 2px;
      accent-color: var(--sc-primary);
    }
    .submit-btn {
      width: 100%;
      padding: 12px 18px;
      font-size: 0.94rem;
      border-radius: 11px;
    }
    .success-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      color: #065f46;
      margin-bottom: 12px;
    }
    .success-ico {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: #059669;
      color: #fff;
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .success-card p {
      margin: 3px 0 8px;
      font-size: 0.82rem;
    }
    .success-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .success-actions a {
      color: #047857;
      text-decoration: underline;
    }
    .success-actions button {
      border: none;
      background: transparent;
      color: var(--sc-primary);
      font-weight: 700;
      padding: 0;
      cursor: pointer;
      font-family: inherit;
    }
    @media (max-width: 520px) {
      .form-row-2 {
        grid-template-columns: 1fr;
        gap: 0;
      }
    }
  `]
})
export class EnquiryFormComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(PublicApiService);

  @Input() preselectedCourseSlug = '';
  @Input() sourceCode = 'WEBSITE_GENERAL';
  @Input() submitLabel = 'Request Free Counselling';
  @Input() showRemarks = false;
  @Input() formId = 'main';

  readonly quickTags = ['Noida Offline', 'Live Online', 'Weekend Batch', 'Free Demo Class', 'Fee & EMI'];
  readonly courses = signal<CourseSummary[]>([]);
  readonly submitting = signal(false);
  readonly submitSuccess = signal(false);
  readonly submitError = signal('');
  readonly submitMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{8,20}$/)]],
    email: ['', [Validators.email]],
    courseSlug: [''],
    remarks: [''],
    consentStatus: [true, [Validators.requiredTrue]]
  });

  ngOnInit(): void {
    this.api.getCourses().subscribe((list) => this.courses.set(list));
    if (this.preselectedCourseSlug) {
      this.form.patchValue({ courseSlug: this.preselectedCourseSlug });
    }
  }

  ngOnChanges(): void {
    if (this.preselectedCourseSlug) {
      this.form.patchValue({ courseSlug: this.preselectedCourseSlug });
    }
  }

  hasTag(tag: string): boolean {
    return (this.form.controls.remarks.value || '').includes(tag);
  }

  toggleQuickTag(tag: string): void {
    const current = (this.form.controls.remarks.value || '').trim();
    const parts = current ? current.split(',').map((p) => p.trim()).filter(Boolean) : [];
    const next = parts.includes(tag) ? parts.filter((p) => p !== tag) : [...parts, tag];
    this.form.patchValue({ remarks: next.join(', ') });
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.submitError.set('');
    this.submitSuccess.set(false);

    const params = new URLSearchParams(window.location.search);
    const val = this.form.getRawValue();

    this.api.submitEnquiry({
      fullName: val.fullName,
      phone: val.phone,
      email: val.email || undefined,
      courseSlug: val.courseSlug || undefined,
      sourceCode: this.sourceCode,
      remarks: val.remarks || undefined,
      consentStatus: val.consentStatus,
      utmSource: params.get('utm_source') ?? undefined,
      utmMedium: params.get('utm_medium') ?? undefined,
      utmCampaign: params.get('utm_campaign') ?? undefined,
      pageUrl: window.location.pathname
    }).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.submitSuccess.set(true);
        this.submitMessage.set(res.message);
        this.form.reset({ courseSlug: this.preselectedCourseSlug, consentStatus: true });
      },
      error: (err) => {
        this.submitting.set(false);
        if (err.status === 0) {
          this.submitSuccess.set(true);
          this.submitMessage.set('Enquiry captured in preview mode! Connect the Spring Boot API to persist leads in MySQL.');
          this.form.reset({ courseSlug: this.preselectedCourseSlug, consentStatus: true });
        } else {
          this.submitError.set(err?.error?.message || 'Unable to submit right now. Please try again or call us.');
        }
      }
    });
  }
}
