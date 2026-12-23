import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { SeoService } from '../../../core/services/seo.service';
import { FirebasePhoneAuthService } from '../../../core/services/firebase-phone-auth.service';
import { FirebaseWebConfig } from '../../../shared/models/auth.models';

@Component({
  selector: 'app-student-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-page sc-section--dark">
      <div class="auth-orb auth-orb--blue" aria-hidden="true"></div>
      <div class="auth-orb auth-orb--amber" aria-hidden="true"></div>

      <div class="sc-container auth-shell">
        <!-- Left Interactive Student Portal Preview Showcase -->
        <div class="auth-showcase">
          <span class="portal-pill">
            <span class="pill-logo"><img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="18" height="18" /></span>
            SKILLCURE STUDENT PORTAL
          </span>
          <h1>Your Live Cohorts, Recordings &amp; <span class="gold-text">Hiring Drives</span></h1>
          <p class="showcase-lead">
            Sign in or create your learner account in seconds using Email or Mobile OTP. Preview what unlocks inside your dashboard:
          </p>

          <div class="portal-preview-card">
            <div class="preview-tabs" role="tablist" aria-label="Portal features preview">
              @for (tab of portalPreviews; track tab.key) {
                <button
                  type="button"
                  role="tab"
                  [class.active]="activePreviewKey() === tab.key"
                  [attr.aria-selected]="activePreviewKey() === tab.key"
                  (click)="activePreviewKey.set(tab.key)"
                >
                  {{ tab.label }}
                </button>
              }
            </div>

            <div class="preview-body">
              <div class="preview-head">
                <span class="preview-ico" aria-hidden="true">{{ activePreview().icon }}</span>
                <div>
                  <strong>{{ activePreview().title }}</strong>
                  <small>{{ activePreview().subtitle }}</small>
                </div>
                <span class="preview-stat">{{ activePreview().metric }}</span>
              </div>
              <ul class="preview-points">
                @for (pt of activePreview().points; track pt) {
                  <li><span>✓</span> {{ pt }}</li>
                }
              </ul>
            </div>
          </div>

          <div class="showcase-trust">
            <span>✓ 1,200+ Learners Placed</span>
            <span>✓ 4.8 ★ (164 Google Reviews)</span>
            <span>✓ 1-Yr Backup Library</span>
          </div>
        </div>

        <!-- Right Elevated OTP Auth Card -->
        <div class="auth-card">
          <div class="auth-card-head">
            <span class="role-pill">Student Account · Instant Access</span>
            <h2>
              {{
                step() === 'INPUT'
                  ? 'Sign In or Get Started'
                  : channel() === 'EMAIL'
                    ? 'Verify Email OTP'
                    : 'Verify Mobile OTP'
              }}
            </h2>
            <p>
              {{
                step() === 'INPUT'
                  ? channel() === 'EMAIL'
                    ? 'We’ll email you a secure 6-digit one-time passcode.'
                    : 'We’ll send a 6-digit verification code to your mobile.'
                  : 'Enter the 6-digit verification code sent to ' + normalizedTarget()
              }}
            </p>
          </div>

          @if (step() === 'INPUT') {
            <div class="channel-switch" role="tablist" aria-label="Login method">
              <button
                type="button"
                [class.active]="channel() === 'EMAIL'"
                (click)="switchChannel('EMAIL')"
              >
                ✉ Email OTP
              </button>
              <button
                type="button"
                [class.active]="channel() === 'PHONE'"
                (click)="switchChannel('PHONE')"
              >
                📱 Mobile OTP
              </button>
            </div>
          }

          @if (errorMessage()) {
            <div class="alert-error">{{ errorMessage() }}</div>
          }

          @if (devOtp()) {
            <div class="alert-dev-otp">
              <span>Dev Mode OTP:</span>
              <strong>{{ devOtp() }}</strong>
              <button type="button" (click)="otp = devOtp() || ''">Auto-fill</button>
            </div>
          }

          <div id="firebase-recaptcha-container"></div>

          @if (step() === 'INPUT') {
            <form (ngSubmit)="onSendOtp()" class="auth-form">
              @if (channel() === 'EMAIL') {
                <label for="studentEmail">Email Address</label>
                <input
                  id="studentEmail"
                  name="email"
                  type="email"
                  [(ngModel)]="email"
                  placeholder="you@example.com"
                  class="text-input"
                  required
                  autocomplete="email"
                />
              } @else {
                <label for="studentPhone">Mobile Number</label>
                <div class="phone-input-wrap">
                  <span class="country-code">+91</span>
                  <input
                    id="studentPhone"
                    name="phone"
                    type="tel"
                    [(ngModel)]="phone"
                    placeholder="98765 43210"
                    required
                    autocomplete="tel"
                  />
                </div>
              }

              <button type="submit" class="sc-btn sc-btn--primary submit-btn" [disabled]="loading()">
                {{
                  loading()
                    ? 'Sending OTP...'
                    : channel() === 'EMAIL'
                      ? 'Continue with Email OTP →'
                      : 'Continue with Mobile OTP →'
                }}
              </button>
            </form>
          } @else {
            <form (ngSubmit)="onVerifyOtp()" class="auth-form">
              <label for="otpCode">6-Digit Verification Code</label>
              <input
                id="otpCode"
                name="otp"
                type="text"
                maxlength="6"
                inputmode="numeric"
                [(ngModel)]="otp"
                placeholder="• • • • • •"
                class="otp-input"
                required
              />

              <button type="submit" class="sc-btn sc-btn--primary submit-btn" [disabled]="loading()">
                {{ loading() ? 'Verifying...' : 'Verify & Open Dashboard →' }}
              </button>

              <div class="otp-actions">
                <button type="button" class="link-btn" (click)="resetToInput()">
                  {{ channel() === 'EMAIL' ? 'Change email' : 'Change number' }}
                </button>
                <button
                  type="button"
                  class="link-btn"
                  [disabled]="resendCooldown() > 0 || loading()"
                  (click)="onSendOtp()"
                >
                  {{ resendCooldown() > 0 ? 'Resend in ' + resendCooldown() + 's' : 'Resend OTP' }}
                </button>
              </div>
            </form>
          }

          <div class="demo-entry-box">
            <div>
              <strong>Want to explore student portal features first?</strong>
              <small>Open the interactive demo workspace (Recordings, Capstones, Hiring Drives &amp; Mentor Desk)</small>
            </div>
            <button type="button" class="demo-entry-btn" (click)="enterDemoWorkspace()">
              Try Demo Student Portal →
            </button>
          </div>

          <div class="card-foot">
            <span>New learner? Your account is created automatically upon OTP verification.</span>
            <div class="foot-links">
              <a routerLink="/courses">Explore Courses</a>
              <span>·</span>
              <a routerLink="/admin/login">Staff Sign In</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .auth-page {
      position: relative;
      overflow: hidden;
      padding: 52px 0 74px;
      min-height: calc(100vh - 74px);
      display: flex;
      align-items: center;
    }
    .auth-orb {
      position: absolute;
      border-radius: 999px;
      filter: blur(80px);
      opacity: 0.35;
      pointer-events: none;
    }
    .auth-orb--blue { width: 380px; height: 380px; background: #2563eb; top: -100px; left: -60px; }
    .auth-orb--amber { width: 300px; height: 300px; background: #f59e0b; bottom: -100px; right: -40px; }
    .auth-shell {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 46px;
      align-items: center;
    }
    .portal-pill {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      border: 1px solid rgba(251, 191, 36, 0.3);
      padding: 5px 12px 5px 6px;
      border-radius: 999px;
      margin-bottom: 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .pill-logo {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .pill-logo img { width: 17px; height: 17px; object-fit: contain; }
    .auth-showcase h1 {
      font-size: clamp(1.95rem, 3.2vw, 2.7rem);
      color: #fff;
      margin-bottom: 12px;
    }
    .gold-text { color: #fbbf24; }
    .showcase-lead {
      color: #cbd5e1;
      font-size: 1rem;
      line-height: 1.6;
      margin: 0 0 22px;
      max-width: 530px;
    }
    .portal-preview-card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(8px);
      border-radius: 18px;
      padding: 16px;
      margin-bottom: 20px;
      box-shadow: 0 22px 48px -18px rgba(0, 0, 0, 0.45);
    }
    .preview-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 14px;
    }
    .preview-tabs button {
      border: 1px solid transparent;
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 8px 10px;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .preview-tabs button.active,
    .preview-tabs button:hover {
      background: rgba(251, 191, 36, 0.16);
      border-color: rgba(251, 191, 36, 0.45);
      color: #fbbf24;
    }
    .preview-body {
      background: rgba(7, 23, 56, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 13px;
      padding: 16px;
    }
    .preview-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .preview-ico {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(37, 99, 235, 0.35);
      display: grid;
      place-items: center;
      font-size: 1.15rem;
      flex-shrink: 0;
    }
    .preview-head strong { display: block; color: #fff; font-size: 0.96rem; }
    .preview-head small { color: #94a3b8; font-size: 0.78rem; }
    .preview-stat {
      margin-left: auto;
      font-size: 0.72rem;
      font-weight: 800;
      background: rgba(34, 197, 94, 0.16);
      color: #86efac;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .preview-points {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 8px;
      font-size: 0.85rem;
      color: #e2e8f0;
    }
    .preview-points li { display: flex; gap: 8px; align-items: center; }
    .preview-points span { color: #fbbf24; font-weight: 800; }
    .showcase-trust {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 18px;
      font-size: 0.82rem;
      font-weight: 600;
      color: #93c5fd;
    }

    .auth-card {
      background: #fff;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-top: 4px solid #f59e0b;
      border-radius: 22px;
      padding: 30px;
      box-shadow: 0 32px 68px -18px rgba(0, 0, 0, 0.55);
    }
    .role-pill {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
      background: var(--sc-primary-soft);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .auth-card-head h2 {
      font-size: 1.48rem;
      color: var(--sc-navy);
      margin-bottom: 6px;
    }
    .auth-card-head p {
      margin: 0 0 20px;
      color: var(--sc-slate-600);
      font-size: 0.9rem;
    }
    .auth-form { display: grid; gap: 13px; }
    .auth-form label { font-size: 0.84rem; font-weight: 700; color: var(--sc-slate-700); }
    .phone-input-wrap {
      display: flex;
      align-items: center;
      border: 1px solid #cbd5e1;
      border-radius: 11px;
      overflow: hidden;
      background: #f8fafc;
    }
    .phone-input-wrap:focus-within,
    .text-input:focus,
    .otp-input:focus {
      background: #fff;
      border-color: var(--sc-primary);
      box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
    }
    .country-code {
      padding: 12px 14px;
      background: #f1f5f9;
      border-right: 1px solid #cbd5e1;
      font-weight: 700;
      color: var(--sc-slate-700);
    }
    .phone-input-wrap input,
    .otp-input,
    .text-input {
      width: 100%;
      border: none;
      padding: 12px 14px;
      font-size: 0.98rem;
      font-family: inherit;
      outline: none;
      background: transparent;
    }
    .otp-input,
    .text-input {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 11px;
    }
    .otp-input {
      letter-spacing: 0.35em;
      text-align: center;
      font-weight: 800;
      font-size: 1.2rem;
    }
    .channel-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 4px;
      background: #f1f5f9;
      border-radius: 12px;
      margin-bottom: 16px;
    }
    .channel-switch button {
      border: none;
      background: transparent;
      padding: 9px 12px;
      border-radius: 9px;
      font-family: inherit;
      font-weight: 700;
      font-size: 0.86rem;
      color: var(--sc-slate-600);
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .channel-switch button.active {
      background: #fff;
      color: var(--sc-navy);
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    }
    .submit-btn {
      width: 100%;
      min-height: 46px;
      font-size: 0.95rem;
      margin-top: 4px;
    }
    .otp-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 4px;
    }
    .link-btn {
      background: none;
      border: none;
      color: var(--sc-primary);
      font-weight: 600;
      font-size: 0.86rem;
      cursor: pointer;
      padding: 4px 0;
    }
    .link-btn:disabled { color: var(--sc-slate-500); cursor: default; }
    .demo-entry-box {
      margin-top: 16px;
      padding: 13px 14px;
      border-radius: 12px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .demo-entry-box strong {
      display: block;
      font-size: 0.82rem;
      color: #92400e;
    }
    .demo-entry-box small {
      display: block;
      font-size: 0.75rem;
      color: #78350f;
      line-height: 1.4;
    }
    .demo-entry-btn {
      width: 100%;
      border: 1px solid #f59e0b;
      background: #f59e0b;
      color: #071738;
      font-family: inherit;
      font-size: 0.82rem;
      font-weight: 800;
      padding: 9px 12px;
      border-radius: 9px;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .demo-entry-btn:hover {
      background: #d97706;
    }
    .card-foot {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid var(--sc-border);
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.78rem;
      color: var(--sc-slate-500);
    }
    .foot-links {
      display: flex;
      justify-content: center;
      gap: 8px;
      font-weight: 700;
      color: var(--sc-primary);
    }
    .alert-error {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 0.86rem;
      margin-bottom: 14px;
    }
    .alert-dev-otp {
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 0.86rem;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .alert-dev-otp button {
      border: none;
      background: var(--sc-primary);
      color: #fff;
      padding: 5px 10px;
      border-radius: 7px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }
    @media (max-width: 960px) {
      .auth-shell { grid-template-columns: 1fr; gap: 28px; }
      .preview-tabs { grid-template-columns: 1fr; }
    }
  `]
})
export class StudentLoginComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly seo = inject(SeoService);
  private readonly firebasePhoneAuth = inject(FirebasePhoneAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private timer?: ReturnType<typeof setInterval>;
  private redirectCourseSlug = '';

  email = '';
  phone = '';
  otp = '';

  readonly channel = signal<'EMAIL' | 'PHONE'>('EMAIL');
  readonly activePreviewKey = signal<'classes' | 'projects' | 'drives'>('classes');

  readonly portalPreviews = [
    {
      key: 'classes' as const,
      label: '🎥 Live Classes',
      icon: '🎥',
      title: 'Live Batches & 1-Yr Backup Library',
      subtitle: 'Zoom links, Noida lab schedule & recordings',
      metric: '94% Avg Attendance',
      points: [
        'Instant access to live cohort schedules & class links',
        'Full HD session recordings for 1 full year',
        'One-click request for repeat backup sessions'
      ]
    },
    {
      key: 'projects' as const,
      label: '📊 Capstone Tracker',
      icon: '📊',
      title: '15+ Real Portfolio & Mock Panel Tracker',
      subtitle: 'Excel, SQL, Power BI, Python & ERP scorecards',
      metric: '15+ Capstones',
      points: [
        'Track weekly assignment & project completion %',
        'Review mentor feedback from live presentations',
        'Unlock verified completion certificates'
      ]
    },
    {
      key: 'drives' as const,
      label: '🎯 Hiring Drives',
      icon: '🎯',
      title: 'Monthly NCR & Pan-India Hiring Drives',
      subtitle: 'Direct applications with 500+ hiring partners',
      metric: '45–60+ / Month',
      points: [
        'One-click job applications from your dashboard',
        'ATS resume & career track matching',
        'Track interview shortlists & offer milestones'
      ]
    }
  ];

  readonly activePreview = computed(
    () => this.portalPreviews.find((p) => p.key === this.activePreviewKey()) ?? this.portalPreviews[0]
  );
  readonly step = signal<'INPUT' | 'OTP'>('INPUT');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly normalizedTarget = signal('');
  readonly devOtp = signal<string | null>(null);
  readonly resendCooldown = signal(0);
  readonly firebaseConfig = signal<FirebaseWebConfig | null>(environment.firebase);

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Student Portal Login',
      'Sign in or register for your SkillCure Academy student dashboard using Email or Mobile OTP.',
      { canonicalPath: '/login', robots: 'noindex, nofollow' }
    );
    this.route.queryParamMap.subscribe((params) => {
      this.redirectCourseSlug = params.get('redirectCourse') ?? '';
    });
    this.auth.getStudentAuthConfig().subscribe({
      next: (cfg) => {
        if (cfg.firebaseEnabled && cfg.firebase) {
          this.firebaseConfig.set(cfg.firebase);
        }
      },
      error: () => {
        // Keep environment.firebase fallback if backend config endpoint is unavailable
      }
    });
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.firebasePhoneAuth.reset();
  }

  switchChannel(next: 'EMAIL' | 'PHONE'): void {
    if (this.channel() === next) return;
    this.channel.set(next);
    this.errorMessage.set(null);
    this.devOtp.set(null);
    this.otp = '';
  }

  onSendOtp(): void {
    this.errorMessage.set(null);
    if (this.channel() === 'EMAIL') {
      const trimmedEmail = this.email.trim();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        this.errorMessage.set('Please enter a valid email address.');
        return;
      }
      this.loading.set(true);
      this.auth.sendStudentEmailOtp(trimmedEmail).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.normalizedTarget.set(res.email);
          this.devOtp.set(res.devOtp);
          this.step.set('OTP');
          this.startCooldown(30);
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(
            this.resolveApiError(err, 'Unable to send email OTP. Please check your email address.')
          );
        }
      });
      return;
    }

    const trimmed = this.phone.trim();
    if (!trimmed) {
      this.errorMessage.set('Please enter your mobile number.');
      return;
    }

    const fbConfig = this.firebaseConfig();
    if (fbConfig) {
      const e164Phone = this.normalizePhone(trimmed);
      if (!e164Phone) {
        this.errorMessage.set('Please enter a valid 10-digit mobile number.');
        return;
      }
      this.loading.set(true);
      void this.firebasePhoneAuth
        .sendOtp(fbConfig, e164Phone, 'firebase-recaptcha-container')
        .then(() => {
          this.loading.set(false);
          this.normalizedTarget.set(e164Phone);
          this.devOtp.set(null);
          this.step.set('OTP');
          this.startCooldown(30);
        })
        .catch((err: unknown) => {
          this.loading.set(false);
          const msg = err instanceof Error ? err.message : 'Unable to send OTP. Please try again.';
          this.errorMessage.set(msg);
        });
      return;
    }

    this.loading.set(true);
    this.auth.sendStudentOtp(trimmed).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.normalizedTarget.set(res.phone);
        this.devOtp.set(res.devOtp);
        this.step.set('OTP');
        this.startCooldown(30);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(this.resolveApiError(err, 'Unable to send OTP. Please check the number.'));
      }
    });
  }

  onVerifyOtp(): void {
    this.errorMessage.set(null);
    const code = this.otp.trim();
    if (code.length !== 6) {
      this.errorMessage.set('Please enter the 6-digit OTP.');
      return;
    }

    if (this.channel() === 'EMAIL') {
      this.loading.set(true);
      this.completeAuth(
        this.auth.verifyStudentEmailOtp(this.normalizedTarget() || this.email.trim(), code),
        'OTP verification failed.'
      );
      return;
    }

    const fbConfig = this.firebaseConfig();
    if (fbConfig) {
      this.loading.set(true);
      void this.firebasePhoneAuth
        .verifyOtpAndGetIdToken(code)
        .then((idToken) => this.completeAuth(this.auth.firebaseStudentLogin(idToken), 'Unable to complete login.'))
        .catch((err: unknown) => {
          this.loading.set(false);
          const msg = err instanceof Error ? err.message : 'OTP verification failed.';
          this.errorMessage.set(msg);
        });
      return;
    }

    this.loading.set(true);
    this.completeAuth(
      this.auth.verifyStudentOtp(this.normalizedTarget() || this.phone, code),
      'OTP verification failed.'
    );
  }

  private completeAuth(obs: ReturnType<AuthService['verifyStudentOtp']>, fallbackError: string): void {
    obs.subscribe({
      next: (res) => {
        this.loading.set(false);
        if (!res.onboardingRequired && this.redirectCourseSlug) {
          void this.router.navigate(['/student/dashboard'], {
            queryParams: { tab: 'COURSES', buy: this.redirectCourseSlug }
          });
          return;
        }
        const target = res.onboardingRequired ? '/student/onboarding' : '/student/dashboard';
        void this.router.navigateByUrl(target);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(this.resolveApiError(err, fallbackError));
      }
    });
  }

  private resolveApiError(err: { status?: number; error?: { message?: string } | string }, fallback: string): string {
    if (err?.error && typeof err.error === 'object' && err.error.message) {
      return err.error.message;
    }
    if (
      err?.status === 0 ||
      err?.status === 502 ||
      err?.status === 504 ||
      (err?.status === 500 && typeof err?.error === 'string')
    ) {
      return 'Backend server is offline or unreachable (port 8080). Start the backend or test on your deployed server.';
    }
    return fallback;
  }

  resetToInput(): void {
    this.step.set('INPUT');
    this.otp = '';
    this.devOtp.set(null);
    this.errorMessage.set(null);
    this.firebasePhoneAuth.reset();
  }

  enterDemoWorkspace(): void {
    this.auth.startStudentDemoSession();
    if (this.redirectCourseSlug) {
      void this.router.navigate(['/student/dashboard'], {
        queryParams: { tab: 'COURSES', buy: this.redirectCourseSlug }
      });
      return;
    }
    void this.router.navigateByUrl('/student/dashboard');
  }

  private normalizePhone(rawPhone: string): string | null {
    const digits = rawPhone.replace(/[^0-9]/g, '');
    if (digits.length === 10) {
      return `+91${digits}`;
    }
    if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits}`;
    }
    if (digits.length >= 10 && digits.length <= 15) {
      return `+${digits}`;
    }
    return null;
  }

  private startCooldown(seconds: number): void {
    this.clearTimer();
    this.resendCooldown.set(seconds);
    this.timer = setInterval(() => {
      const next = this.resendCooldown() - 1;
      this.resendCooldown.set(Math.max(0, next));
      if (next <= 0) {
        this.clearTimer();
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}

