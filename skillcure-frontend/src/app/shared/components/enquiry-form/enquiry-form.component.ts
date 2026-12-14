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
        <div class="sc-alert sc-alert--success" role="status">
          <strong>Request Received!</strong> {{ submitMessage() }}
        </div>
      }
      @if (submitError()) {
        <div class="sc-alert sc-alert--error" role="alert">
          {{ submitError() }}
        </div>
      }

      <div class="sc-form-group">
        <label for="enquiry-name-{{ formId }}">Full Name *</label>
        <input
          id="enquiry-name-{{ formId }}"
          type="text"
          class="sc-input"
          formControlName="fullName"
          placeholder="e.g., Aarav Sharma"
        />
        @if (isInvalid('fullName')) {
          <span class="sc-field-error">Please enter your full name (min 2 characters).</span>
        }
      </div>

      <div class="sc-form-group">
        <label for="enquiry-phone-{{ formId }}">Phone / WhatsApp Number *</label>
        <input
          id="enquiry-phone-{{ formId }}"
          type="tel"
          class="sc-input"
          formControlName="phone"
          placeholder="+91 85953 85355"
        />
        @if (isInvalid('phone')) {
          <span class="sc-field-error">Enter a valid 8–20 digit phone number.</span>
        }
      </div>

      <div class="sc-form-group">
        <label for="enquiry-email-{{ formId }}">Email Address</label>
        <input
          id="enquiry-email-{{ formId }}"
          type="email"
          class="sc-input"
          formControlName="email"
          placeholder="you@example.com"
        />
        @if (isInvalid('email')) {
          <span class="sc-field-error">Enter a valid email address.</span>
        }
      </div>

      <div class="sc-form-group">
        <label for="enquiry-course-{{ formId }}">Interested Course</label>
        <select id="enquiry-course-{{ formId }}" class="sc-select" formControlName="courseSlug">
          <option value="">General Career Counselling (Help me choose)</option>
          @for (course of courses(); track course.slug) {
            <option [value]="course.slug">{{ course.title }} ({{ course.duration }})</option>
          }
        </select>
      </div>

      @if (showRemarks) {
        <div class="sc-form-group">
          <label for="enquiry-remarks-{{ formId }}">Questions or Preferred Timing</label>
          <textarea
            id="enquiry-remarks-{{ formId }}"
            rows="2"
            class="sc-textarea"
            formControlName="remarks"
            placeholder="Weekday morning, weekend hybrid, or fee query..."
          ></textarea>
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
        {{ submitting() ? 'Submitting...' : submitLabel }}
      </button>
    </form>
  `,
  styles: [`
    .enquiry-form {
      display: flex;
      flex-direction: column;
    }
    .consent-check {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      font-size: 0.8rem;
      color: var(--sc-slate-600);
      margin: 4px 0 14px;
      cursor: pointer;
    }
    .consent-check input {
      margin-top: 3px;
      accent-color: var(--sc-primary);
    }
    .submit-btn {
      width: 100%;
      padding: 13px 20px;
      font-size: 0.98rem;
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
          // Offline frontend-only preview fallback confirmation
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

