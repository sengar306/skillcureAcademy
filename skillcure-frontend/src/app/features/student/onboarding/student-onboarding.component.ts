import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import { PublicApiService } from '../../../core/services/public-api.service';
import { CourseSummary } from '../../../shared/models/public.models';
import { StudentStatus } from '../../../shared/models/auth.models';

@Component({
  selector: 'app-student-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="onboarding-page sc-grid-bg">
      <div class="sc-container onboarding-wrap">
        <div class="onboarding-card">
          <div class="onboarding-head">
            <div class="onb-brand">
              <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="32" height="32" />
              <span>SkillCure Academy</span>
            </div>
            <span class="sc-eyebrow">Step 2 of 2 • Complete Your Student Profile</span>
            <h1>Tell us about yourself</h1>
            <p>
              Help our mentors and placement team personalise your learning roadmap, batch
              recommendations, and hiring drive eligibility.
            </p>
          </div>

          @if (errorMessage()) {
            <div class="alert-error">{{ errorMessage() }}</div>
          }

          <form (ngSubmit)="onSubmit()" class="onboarding-form">
            <div class="form-section">
              <h3>1. Personal &amp; Contact Details</h3>
              <div class="grid-2">
                <div class="field">
                  <label for="fullName">Full Name *</label>
                  <input id="fullName" name="fullName" type="text" [(ngModel)]="fullName" required placeholder="e.g. Rohan Sharma" />
                </div>
                <div class="field">
                  <label for="email">Email Address *</label>
                  <input id="email" name="email" type="email" [(ngModel)]="email" required placeholder="rohan@example.com" />
                </div>
                <div class="field">
                  <label for="city">City *</label>
                  <input id="city" name="city" type="text" [(ngModel)]="city" required placeholder="e.g. Noida / Delhi NCR" />
                </div>
                <div class="field checkbox-field">
                  <label class="checkbox-label">
                    <input type="checkbox" name="whatsappConsent" [(ngModel)]="whatsappConsent" />
                    <span>Send batch updates &amp; placement alerts on WhatsApp{{ auth.user()?.phone ? ' (' + auth.user()?.phone + ')' : '' }}</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>2. Education Background</h3>
              <div class="grid-3">
                <div class="field">
                  <label for="collegeName">College / University</label>
                  <input id="collegeName" name="collegeName" type="text" [(ngModel)]="collegeName" placeholder="e.g. AKTU / Delhi University" />
                </div>
                <div class="field">
                  <label for="degree">Highest Degree</label>
                  <input id="degree" name="degree" type="text" [(ngModel)]="degree" placeholder="e.g. B.Tech / BCA / B.Com" />
                </div>
                <div class="field">
                  <label for="graduationYear">Passout Year</label>
                  <input id="graduationYear" name="graduationYear" type="number" min="1995" max="2032" [(ngModel)]="graduationYear" placeholder="2025" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>3. Current Status &amp; Experience</h3>
              <div class="grid-3">
                <div class="field">
                  <label for="currentStatus">Current Status *</label>
                  <select id="currentStatus" name="currentStatus" [(ngModel)]="currentStatus" required>
                    <option value="STUDENT">College Student</option>
                    <option value="FRESHER">Graduate / Fresher</option>
                    <option value="WORKING_PROFESSIONAL">Working Professional</option>
                    <option value="CAREER_SWITCHER">Career Switcher</option>
                  </select>
                </div>
                <div class="field">
                  <label for="experienceYears">Experience (Years)</label>
                  <input id="experienceYears" name="experienceYears" type="number" min="0" max="40" [(ngModel)]="experienceYears" />
                </div>
                <div class="field">
                  <label for="currentCompany">Current / Last Company</label>
                  <input id="currentCompany" name="currentCompany" type="text" [(ngModel)]="currentCompany" placeholder="Optional" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>4. Career Track &amp; Resume</h3>
              <div class="grid-2">
                <div class="field">
                  <label for="interestedCourseId">Interested Course</label>
                  <select id="interestedCourseId" name="interestedCourseId" [(ngModel)]="interestedCourseId">
                    <option [ngValue]="null">Select a primary course</option>
                    @for (c of courses(); track c.id) {
                      <option [ngValue]="c.id">{{ c.title }} ({{ c.duration }})</option>
                    }
                  </select>
                </div>
                <div class="field">
                  <label for="careerTrack">Target Career Role</label>
                  <input id="careerTrack" name="careerTrack" type="text" [(ngModel)]="careerTrack" placeholder="e.g. Data Analyst, Cloud Engineer, SAP Consultant" />
                </div>
                <div class="field">
                  <label for="resumeFile">Upload Resume (PDF / DOC / DOCX, max 5MB)</label>
                  <input id="resumeFile" type="file" accept=".pdf,.doc,.docx" (change)="onFileSelected($event)" />
                  @if (uploadingResume()) {
                    <small class="hint">Uploading resume...</small>
                  } @else if (resumeFileName) {
                    <small class="hint success">Attached: {{ resumeFileName }}</small>
                  }
                </div>
                <div class="field">
                  <label for="resumeUrl">Or Paste Resume Link (Google Drive / Portfolio)</label>
                  <input id="resumeUrl" name="resumeUrl" type="text" [(ngModel)]="resumeUrl" placeholder="https://..." />
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="sc-btn sc-btn--primary save-btn" [disabled]="saving() || uploadingResume()">
                {{ saving() ? 'Saving Profile...' : 'Save &amp; Go to Student Dashboard →' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .onboarding-page {
      padding: 46px 0 80px;
      min-height: calc(100vh - 78px);
    }
    .onboarding-wrap {
      max-width: 920px;
    }
    .onboarding-card {
      background: #fff;
      border: 1px solid var(--sc-border);
      border-radius: 22px;
      padding: 36px;
      box-shadow: var(--sc-shadow-md);
    }
    .onboarding-head h1 {
      font-size: clamp(1.7rem, 2.5vw, 2.1rem);
      color: var(--sc-navy);
      margin-bottom: 8px;
    }
    .onb-brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      margin-bottom: 12px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 800;
      font-size: 1rem;
      color: var(--sc-navy);
    }
    .onb-brand img { width: 32px; height: 32px; object-fit: contain; }
    .onboarding-head p {
      color: var(--sc-slate-600);
      margin: 0 0 26px;
    }
    .onboarding-form {
      display: grid;
      gap: 24px;
    }
    .form-section {
      padding: 20px;
      border: 1px solid var(--sc-border);
      border-radius: 16px;
      background: #fbfdff;
    }
    .form-section h3 {
      font-size: 1.05rem;
      color: var(--sc-navy);
      margin-bottom: 16px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .field {
      display: grid;
      gap: 6px;
      align-content: start;
    }
    .field label {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--sc-slate-700);
    }
    .field input,
    .field select {
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.94rem;
      background: #fff;
    }
    .checkbox-field {
      align-content: center;
      padding-top: 22px;
    }
    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-weight: 500 !important;
      cursor: pointer;
    }
    .hint {
      font-size: 0.8rem;
      color: var(--sc-slate-600);
    }
    .hint.success {
      color: var(--sc-emerald);
      font-weight: 600;
    }
    .alert-error {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 0.9rem;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
    }
    .save-btn {
      min-height: 48px;
      padding: 0 28px;
      font-size: 0.98rem;
    }
    @media (max-width: 760px) {
      .onboarding-card {
        padding: 22px;
      }
      .grid-2,
      .grid-3 {
        grid-template-columns: 1fr;
      }
      .checkbox-field {
        padding-top: 4px;
      }
    }
  `]
})
export class StudentOnboardingComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly portalApi = inject(PortalApiService);
  private readonly publicApi = inject(PublicApiService);
  private readonly router = inject(Router);

  readonly courses = signal<CourseSummary[]>([]);
  readonly saving = signal(false);
  readonly uploadingResume = signal(false);
  readonly errorMessage = signal<string | null>(null);

  fullName = '';
  email = '';
  city = '';
  whatsappConsent = true;
  collegeName = '';
  degree = '';
  graduationYear: number | null = 2025;
  currentStatus: StudentStatus = 'FRESHER';
  experienceYears: number | null = 0;
  currentCompany = '';
  interestedCourseId: number | null = null;
  careerTrack = '';
  resumeUrl = '';
  resumeFileName = '';

  ngOnInit(): void {
    const authEmail = this.auth.user()?.email;
    if (authEmail) {
      this.email = authEmail;
    }
    this.publicApi.getCourses().subscribe((list) => this.courses.set(list));
    this.portalApi.getStudentProfile().subscribe({
      next: (profile) => {
        if (profile.fullName) this.fullName = profile.fullName;
        if (profile.email) this.email = profile.email;
        if (profile.city) this.city = profile.city;
        this.whatsappConsent = profile.whatsappConsent;
        if (profile.collegeName) this.collegeName = profile.collegeName;
        if (profile.degree) this.degree = profile.degree;
        if (profile.graduationYear) this.graduationYear = profile.graduationYear;
        if (profile.currentStatus) this.currentStatus = profile.currentStatus;
        if (profile.experienceYears !== null) this.experienceYears = profile.experienceYears;
        if (profile.currentCompany) this.currentCompany = profile.currentCompany;
        if (profile.interestedCourseId) this.interestedCourseId = profile.interestedCourseId;
        if (profile.careerTrack) this.careerTrack = profile.careerTrack;
        if (profile.resumeUrl) this.resumeUrl = profile.resumeUrl;
        if (profile.resumeFileName) this.resumeFileName = profile.resumeFileName;
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.errorMessage.set(null);
    this.uploadingResume.set(true);
    this.portalApi.uploadResume(file).subscribe({
      next: (res) => {
        this.uploadingResume.set(false);
        this.resumeUrl = res.resumeUrl;
        this.resumeFileName = res.resumeFileName;
      },
      error: (err) => {
        this.uploadingResume.set(false);
        this.errorMessage.set(err?.error?.message || 'Could not upload resume.');
      }
    });
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (!this.fullName.trim() || !this.email.trim() || !this.city.trim()) {
      this.errorMessage.set('Please fill in Full Name, Email, and City.');
      return;
    }

    this.saving.set(true);
    this.portalApi
      .saveStudentOnboarding({
        fullName: this.fullName.trim(),
        email: this.email.trim(),
        city: this.city.trim(),
        whatsappConsent: this.whatsappConsent,
        collegeName: this.collegeName.trim() || undefined,
        degree: this.degree.trim() || undefined,
        graduationYear: this.graduationYear,
        currentStatus: this.currentStatus,
        experienceYears: this.experienceYears ?? 0,
        currentCompany: this.currentCompany.trim() || undefined,
        interestedCourseId: this.interestedCourseId,
        careerTrack: this.careerTrack.trim() || undefined,
        resumeUrl: this.resumeUrl.trim() || undefined,
        resumeFileName: this.resumeFileName.trim() || undefined
      })
      .subscribe({
        next: (saved) => {
          this.saving.set(false);
          this.auth.markOnboardingComplete(saved.fullName || this.fullName, saved.email || this.email);
          void this.router.navigateByUrl('/student/dashboard');
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err?.error?.message || 'Unable to save onboarding details.');
        }
      });
  }
}

