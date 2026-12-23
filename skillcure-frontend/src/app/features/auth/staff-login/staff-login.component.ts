import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-staff-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="staff-auth-page">
      <div class="sc-container staff-auth-shell">
        <div class="staff-aside">
          <div class="brand-chip">
            <span class="chip-logo"><img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="18" height="18" /></span>
            <span>SkillCure Academy CRM</span>
          </div>
          <h1>Executive Lead &amp; Admissions Workspace</h1>
          <p>
            Secure staff portal for Meta Facebook &amp; Instagram Lead Ads, counsellor follow-ups,
            batch admissions, and placement operations.
          </p>
          <ul class="aside-points">
            <li><span>01</span> Real-time Meta Lead Ads ingestion &amp; round-robin routing</li>
            <li><span>02</span> Role-based access for Admin, Manager &amp; Counsellors</li>
            <li><span>03</span> Follow-up reminders, call/WhatsApp tracking &amp; audit logs</li>
          </ul>
        </div>

        <div class="staff-card">
          @if (mode() === 'LOGIN') {
            <div class="staff-head">
              <span class="badge">Staff Portal Sign In</span>
              <h2>Sign in to SkillCure CRM</h2>
              <p>Use your authorized SkillCure Academy staff email and password.</p>
            </div>

            @if (errorMessage()) {
              <div class="alert-error">{{ errorMessage() }}</div>
            }
            @if (successMessage()) {
              <div class="alert-success">{{ successMessage() }}</div>
            }

            <form [formGroup]="loginForm" (ngSubmit)="onLogin()" class="staff-form">
              <div class="field">
                <label for="staffEmail">Work Email / Username</label>
                <input
                  id="staffEmail"
                  type="email"
                  formControlName="email"
                  placeholder="name@skillcureacademy.com"
                  autocomplete="email"
                />
                @if (loginForm.controls.email.touched && loginForm.controls.email.invalid) {
                  <small class="field-err">Please enter a valid work email address.</small>
                }
              </div>

              <div class="field">
                <label for="staffPassword">Password</label>
                <input
                  id="staffPassword"
                  type="password"
                  formControlName="password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                />
                @if (loginForm.controls.password.touched && loginForm.controls.password.invalid) {
                  <small class="field-err">Password is required.</small>
                }
              </div>

              <div class="form-row-between">
                <label class="remember-label">
                  <input type="checkbox" formControlName="rememberMe" />
                  <span>Remember me (30 days)</span>
                </label>
                <button type="button" class="link-btn" (click)="openForgot()">Forgot password?</button>
              </div>

              <button type="submit" class="submit-btn" [disabled]="loading()">
                {{ loading() ? 'Authenticating...' : 'Sign In to CRM' }}
              </button>
            </form>

            <div class="demo-box">
              <div class="demo-title">Quick Demo Role Accounts (Password: <code>Admin&#64;123</code>)</div>
              <div class="demo-chips">
                @for (acc of demoAccounts; track acc.email) {
                  <button type="button" class="demo-chip" (click)="fillDemo(acc.email)">
                    {{ acc.label }}
                  </button>
                }
              </div>
            </div>
          } @else {
            <div class="staff-head">
              <span class="badge">Password Recovery</span>
              <h2>{{ resetStep() === 'REQUEST' ? 'Reset Staff Password' : 'Enter Reset Code' }}</h2>
              <p>
                {{
                  resetStep() === 'REQUEST'
                    ? 'Enter your staff email to receive a 6-digit password reset code.'
                    : 'Enter the reset code and choose a new password.'
                }}
              </p>
            </div>

            @if (errorMessage()) {
              <div class="alert-error">{{ errorMessage() }}</div>
            }
            @if (devResetCode()) {
              <div class="alert-dev">
                <span>Dev Reset Code: <strong>{{ devResetCode() }}</strong></span>
                <button type="button" (click)="resetForm.patchValue({ resetCode: devResetCode() || '' })">Use Code</button>
              </div>
            }

            @if (resetStep() === 'REQUEST') {
              <form [formGroup]="forgotForm" (ngSubmit)="onRequestReset()" class="staff-form">
                <div class="field">
                  <label for="forgotEmail">Staff Email</label>
                  <input id="forgotEmail" type="email" formControlName="email" placeholder="name@skillcureacademy.com" />
                </div>
                <button type="submit" class="submit-btn" [disabled]="loading()">
                  {{ loading() ? 'Sending...' : 'Send Reset Code' }}
                </button>
              </form>
            } @else {
              <form [formGroup]="resetForm" (ngSubmit)="onResetPassword()" class="staff-form">
                <div class="field">
                  <label for="resetCode">6-Digit Reset Code</label>
                  <input id="resetCode" type="text" formControlName="resetCode" placeholder="123456" />
                </div>
                <div class="field">
                  <label for="newPassword">New Password (min 6 chars)</label>
                  <input id="newPassword" type="password" formControlName="newPassword" placeholder="Enter new password" />
                </div>
                <button type="submit" class="submit-btn" [disabled]="loading()">
                  {{ loading() ? 'Updating...' : 'Update Password' }}
                </button>
              </form>
            }

            <div class="back-student">
              <button type="button" class="link-btn" (click)="backToLogin()">← Back to Staff Login</button>
            </div>
          }

          <div class="back-student">
            <a routerLink="/login">← Student Portal Login</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .staff-auth-page {
      min-height: calc(100vh - 78px);
      background: #0b1f3a;
      padding: 48px 0;
      display: flex;
      align-items: center;
    }
    .staff-auth-shell {
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: 44px;
      align-items: center;
    }
    .staff-aside {
      color: #f8fafc;
    }
    .brand-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px 5px 6px;
      border: 1px solid rgba(197, 155, 39, 0.55);
      color: #e6c66a;
      border-radius: 8px;
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 16px;
    }
    .chip-logo {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: #fff;
      display: grid;
      place-items: center;
    }
    .chip-logo img { width: 18px; height: 18px; object-fit: contain; }
    .staff-aside h1 {
      color: #faf8f3;
      font-size: clamp(1.9rem, 3vw, 2.5rem);
      margin-bottom: 14px;
    }
    .staff-aside p {
      color: #cbd5e1;
      max-width: 500px;
      margin: 0 0 26px;
      font-size: 1rem;
    }
    .aside-points {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 12px;
    }
    .aside-points li {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #e2e8f0;
      font-size: 0.93rem;
    }
    .aside-points li span {
      padding: 4px 8px;
      border-radius: 6px;
      background: rgba(197, 155, 39, 0.16);
      border: 1px solid rgba(197, 155, 39, 0.4);
      color: #e6c66a;
      font-size: 0.75rem;
      font-weight: 800;
    }
    .staff-card {
      width: 100%;
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 14px;
      padding: 32px;
      box-shadow: 0 20px 48px rgba(4, 12, 24, 0.35);
    }
    .badge {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #8c6b14;
      background: #faf8f3;
      border: 1px solid #e6d7a7;
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 10px;
    }
    .staff-head h2 {
      font-size: 1.5rem;
      color: #0b1f3a;
      margin-bottom: 6px;
    }
    .staff-head p {
      margin: 0 0 20px;
      color: #475569;
      font-size: 0.9rem;
    }
    .staff-form {
      display: grid;
      gap: 15px;
    }
    .field {
      display: grid;
      gap: 5px;
    }
    .field label {
      font-size: 0.84rem;
      font-weight: 700;
      color: #1e293b;
    }
    .field input {
      padding: 11px 13px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 0.94rem;
      font-family: inherit;
    }
    .field input:focus {
      outline: none;
      border-color: #0b1f3a;
      box-shadow: 0 0 0 3px rgba(11, 31, 58, 0.1);
    }
    .field-err {
      color: #b91c1c;
      font-size: 0.78rem;
    }
    .form-row-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    .remember-label {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 0.84rem;
      color: #334155;
      cursor: pointer;
    }
    .link-btn {
      background: none;
      border: none;
      color: #0b1f3a;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      text-decoration: underline;
      padding: 0;
    }
    .submit-btn {
      width: 100%;
      min-height: 46px;
      border-radius: 8px;
      border: 1px solid #0b1f3a;
      background: #0b1f3a;
      color: #faf8f3;
      font-family: inherit;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
    }
    .submit-btn:hover:not(:disabled) {
      background: #132f54;
    }
    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .alert-error {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 10px 13px;
      font-size: 0.86rem;
      margin-bottom: 14px;
    }
    .alert-success {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      border-radius: 8px;
      padding: 10px 13px;
      font-size: 0.86rem;
      margin-bottom: 14px;
    }
    .alert-dev {
      background: #faf8f3;
      color: #0b1f3a;
      border: 1px solid #c59b27;
      border-radius: 8px;
      padding: 9px 12px;
      font-size: 0.84rem;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .alert-dev button {
      border: 1px solid #0b1f3a;
      background: #0b1f3a;
      color: #fff;
      border-radius: 6px;
      padding: 4px 9px;
      font-size: 0.76rem;
      cursor: pointer;
    }
    .demo-box {
      margin-top: 20px;
      padding: 13px;
      border-radius: 10px;
      background: #faf8f3;
      border: 1px solid #e5e1d8;
    }
    .demo-title {
      font-size: 0.79rem;
      font-weight: 700;
      color: #334155;
      margin-bottom: 9px;
    }
    .demo-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .demo-chip {
      border: 1px solid #cbd5e1;
      background: #fff;
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
      color: #0b1f3a;
    }
    .demo-chip:hover {
      border-color: #c59b27;
      background: #fffdf7;
    }
    .back-student {
      margin-top: 16px;
      text-align: center;
      font-size: 0.86rem;
      font-weight: 600;
      color: #0b1f3a;
    }
    @media (max-width: 920px) {
      .staff-auth-shell {
        grid-template-columns: 1fr;
        gap: 24px;
      }
    }
  `]
})
export class StaffLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'LOGIN' | 'FORGOT'>('LOGIN');
  readonly resetStep = signal<'REQUEST' | 'VERIFY'>('REQUEST');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly devResetCode = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    rememberMe: [true]
  });

  readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  readonly resetForm = this.fb.nonNullable.group({
    resetCode: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  readonly demoAccounts = [
    { label: 'Super Admin', email: 'superadmin@skillcureacademy.com' },
    { label: 'Admin', email: 'admin@skillcureacademy.com' },
    { label: 'Manager', email: 'manager@skillcureacademy.com' },
    { label: 'Counsellor', email: 'counsellor@skillcureacademy.com' },
    { label: 'Trainer', email: 'trainer@skillcureacademy.com' },
    { label: 'Placement Mgr', email: 'placement@skillcureacademy.com' }
  ];

  fillDemo(email: string): void {
    this.loginForm.patchValue({ email, password: 'Admin@123' });
  }

  onLogin(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, password, rememberMe } = this.loginForm.getRawValue();
    this.loading.set(true);
    this.auth.staffLogin(email.trim(), password, rememberMe).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/admin/dashboard');
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 0 || err?.status === 404 || err?.status >= 502) {
          this.errorMessage.set(
            `Unable to reach the SkillCure backend API (HTTP ${err?.status || 0}). Run "npm start" in skillcure-frontend and ensure the backend/proxy is running.`
          );
          return;
        }
        this.errorMessage.set(err?.error?.message || 'Invalid staff credentials.');
      }
    });
  }

  openForgot(): void {
    this.mode.set('FORGOT');
    this.resetStep.set('REQUEST');
    this.errorMessage.set(null);
    this.devResetCode.set(null);
    this.forgotForm.patchValue({ email: this.loginForm.controls.email.value });
  }

  backToLogin(): void {
    this.mode.set('LOGIN');
    this.errorMessage.set(null);
    this.devResetCode.set(null);
  }

  onRequestReset(): void {
    this.errorMessage.set(null);
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.forgotStaffPassword(this.forgotForm.controls.email.value.trim()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.devResetCode.set(res.devResetCode);
        this.resetStep.set('VERIFY');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to send reset code.');
      }
    });
  }

  onResetPassword(): void {
    this.errorMessage.set(null);
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }
    const email = this.forgotForm.controls.email.value.trim();
    const { resetCode, newPassword } = this.resetForm.getRawValue();
    this.loading.set(true);
    this.auth.resetStaffPassword(email, resetCode.trim(), newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.mode.set('LOGIN');
        this.loginForm.patchValue({ email, password: '' });
        this.successMessage.set('Password updated. Sign in with your new password.');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Failed to reset password.');
      }
    });
  }
}
