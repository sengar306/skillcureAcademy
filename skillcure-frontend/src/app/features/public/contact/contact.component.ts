import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ScrollRevealDirective],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container hero-in">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">CONTACT SKILLCURE ACADEMY</span>
        <h1>
          Visit Our Noida Campus or <span class="sc-gradient-text">Connect Online</span>
        </h1>
        <p>
          Questions about courses, upcoming batches, fee/EMI plans, or placement support? Call, WhatsApp, or send us a message below.
        </p>
      </div>
    </section>

    <section class="sc-section sc-grid-bg">
      <div class="sc-container contact-grid">
        <div class="sc-card form-panel" appScrollReveal>
          <span class="sc-eyebrow">Free Career Consultation</span>
          <h2>Send Us an Enquiry</h2>
          <p class="panel-sub">Our Noida admissions &amp; counselling desk replies promptly.</p>

          @if (successMessage()) {
            <div class="sc-alert sc-alert--success" role="status">{{ successMessage() }}</div>
          }
          @if (errorMessage()) {
            <div class="sc-alert sc-alert--error" role="alert">{{ errorMessage() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <div class="two-col">
              <div class="sc-form-group">
                <label for="c-name">Full Name *</label>
                <input id="c-name" type="text" class="sc-input" formControlName="fullName" placeholder="Your full name" />
                @if (isInvalid('fullName')) {
                  <span class="sc-field-error">Full name is required.</span>
                }
              </div>

              <div class="sc-form-group">
                <label for="c-phone">Phone / WhatsApp *</label>
                <input id="c-phone" type="tel" class="sc-input" formControlName="phone" placeholder="+91 85953 85355" />
                @if (isInvalid('phone')) {
                  <span class="sc-field-error">Enter a valid phone number.</span>
                }
              </div>
            </div>

            <div class="two-col">
              <div class="sc-form-group">
                <label for="c-email">Email Address *</label>
                <input id="c-email" type="email" class="sc-input" formControlName="email" placeholder="you@example.com" />
                @if (isInvalid('email')) {
                  <span class="sc-field-error">Enter a valid email address.</span>
                }
              </div>

              <div class="sc-form-group">
                <label for="c-centre">Preferred Centre / Mode</label>
                <select id="c-centre" class="sc-select" formControlName="centrePreference">
                  <option value="Noida Sector 2 (Sec 15 Metro)">Noida Sector 2 (Below Sec 15 Metro)</option>
                  <option value="Live Interactive Online">Live Interactive Online</option>
                  <option value="Online & Offline Hybrid">Online &amp; Offline Hybrid</option>
                </select>
              </div>
            </div>

            <div class="sc-form-group">
              <label for="c-subject">Subject *</label>
              <input id="c-subject" type="text" class="sc-input" formControlName="subject" placeholder="Course enquiry, batch timing, or campus visit" />
              @if (isInvalid('subject')) {
                <span class="sc-field-error">Please enter a brief subject.</span>
              }
            </div>

            <div class="sc-form-group">
              <label for="c-message">Message *</label>
              <textarea id="c-message" rows="4" class="sc-textarea" formControlName="message" placeholder="Tell us about your background and preferred course..."></textarea>
              @if (isInvalid('message')) {
                <span class="sc-field-error">Please enter at least 10 characters.</span>
              }
            </div>

            <label class="consent-row">
              <input type="checkbox" formControlName="consentStatus" />
              <span>I agree to the Terms &amp; Conditions and authorize SkillCure Academy to contact me.</span>
            </label>
            @if (isInvalid('consentStatus')) {
              <span class="sc-field-error">Consent is required to submit this form.</span>
            }

            <button type="submit" class="sc-btn sc-btn--primary" [disabled]="submitting()">
              {{ submitting() ? 'Sending...' : 'Submit Enquiry →' }}
            </button>
          </form>
        </div>

        <aside class="info-stack" id="noida-centre">
          <div class="sc-card info-card info-card--navy" appScrollReveal [revealDelay]="80">
            <span class="badge-light">Noida Institute · 4.8 ★ (164 Google Reviews)</span>
            <h3>SkillCure Academy — Sector 2, Noida</h3>
            <p>A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, Uttar Pradesh 201301</p>
            <p><strong>Phone / WhatsApp:</strong> +91 85953 85355</p>
            <p><strong>Email:</strong> Skillcureacademy&#64;gmail.com</p>
            <p><strong>Hours:</strong> Mon – Sat, 9:30 AM – 7:00 PM IST</p>
            <div class="cta-links">
              <a
                href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20I%20want%20to%20book%20a%20free%20career%20consultation."
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn sc-btn--whatsapp"
              >
                WhatsApp Us
              </a>
              <a href="tel:+918595385355" class="sc-btn btn-white-outline">Call +91 85953 85355</a>
            </div>
          </div>

          <div class="sc-card info-card" appScrollReveal [revealDelay]="150">
            <h3>Directions &amp; Metro Connectivity</h3>
            <p>Located directly below Noida Sector 15 Metro Station (Blue Line) in A Block, Sector 2, Noida — easy commute from Delhi, Ghaziabad, and Greater Noida.</p>
            <a
              href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
              target="_blank"
              rel="noopener noreferrer"
              class="sc-btn sc-btn--outline"
            >
              Open Sector 2 Noida in Google Maps ↗
            </a>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: [`
    .hero-in {
      animation: fadeSlide 0.6s ease both;
    }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .contact-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 28px;
      align-items: start;
    }
    .form-panel,
    .info-card {
      padding: 28px;
      box-shadow: var(--sc-shadow-md);
    }
    .info-card--navy {
      background: linear-gradient(145deg, #0b2c66 0%, #103d8c 100%);
      color: #fff;
      border-color: transparent;
    }
    .info-card--navy h3 {
      color: #fff;
    }
    .info-card--navy p {
      color: #dbeafe !important;
    }
    .badge-light {
      display: inline-block;
      background: rgba(255, 255, 255, 0.16);
      color: #fff;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .btn-white-outline {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.32);
    }
    .btn-white-outline:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .panel-sub {
      margin: 4px 0 18px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .consent-row {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      font-size: 0.84rem;
      color: var(--sc-slate-600);
      margin-bottom: 16px;
      cursor: pointer;
    }
    .info-stack {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .info-card h3 {
      margin: 6px 0 10px;
    }
    .info-card p {
      margin: 0 0 8px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .cta-links {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }
    @media (max-width: 900px) {
      .contact-grid,
      .two-col {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ContactComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);

  readonly submitting = signal(false);
  readonly successMessage = signal('');
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{8,20}$/)]],
    email: ['', [Validators.required, Validators.email]],
    centrePreference: ['Noida Sector 2 (Sec 15 Metro)'],
    subject: ['', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
    consentStatus: [true, [Validators.requiredTrue]]
  });

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Contact Us',
      'Contact SkillCure Academy Noida (A-78, Below Sector 15 Metro Station, Sector 2), call +91 85953 85355, or submit a free enquiry.'
    );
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
    this.successMessage.set('');
    this.errorMessage.set('');

    this.api.submitContact(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.successMessage.set(res.message);
        this.form.reset({ centrePreference: 'Noida Sector 2 (Sec 15 Metro)', consentStatus: true });
      },
      error: (err) => {
        this.submitting.set(false);
        if (err.status === 0) {
          this.successMessage.set('Message captured in preview mode! Connect the Spring Boot API to persist enquiries in MySQL.');
          this.form.reset({ centrePreference: 'Noida Sector 2 (Sec 15 Metro)', consentStatus: true });
        } else {
          this.errorMessage.set(err?.error?.message || 'Unable to send message right now.');
        }
      }
    });
  }
}
