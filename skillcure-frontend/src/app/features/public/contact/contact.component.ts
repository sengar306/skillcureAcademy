import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicApiService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { Tilt3dDirective } from '../../../shared/directives/tilt-3d.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ScrollRevealDirective, Tilt3dDirective],
  template: `
    <!-- 1. EXECUTIVE DARK CONTACT & CONCIERGE HERO -->
    <section class="contact-hero sc-section--dark">
      <div class="sc-container">
        <div class="c-hero-top hero-in">
          <div>
            <span class="c-eyebrow">NOIDA CAMPUS &amp; ONLINE COUNSELLING DESK</span>
            <h1>
              Visit Our Noida Campus or <span class="c-amber">Connect Instantly</span>
            </h1>
            <p class="c-lead">
              Book a free 1-on-1 career call, visit our computer labs directly below Noida Sector 15 Metro Station, or message our team on WhatsApp.
            </p>
          </div>
          <div class="desk-badge">
            <span class="live-dot" aria-hidden="true"></span>
            <div>
              <strong>Admissions Desk Active</strong>
              <small>Mon – Sat · 9:30 AM – 7:00 PM IST</small>
            </div>
          </div>
        </div>

        <!-- Quick Channel Action Grid -->
        <div class="channel-grid">
          <a
            href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20I%20want%20to%20book%20a%20free%20career%20consultation."
            target="_blank"
            rel="noopener noreferrer"
            class="channel-card channel-card--wa"
          >
            <span class="ch-ico" aria-hidden="true">💬</span>
            <div class="ch-txt">
              <strong>WhatsApp Counselling</strong>
              <small>Fastest response (~5 mins)</small>
            </div>
            <span class="ch-go">↗</span>
          </a>

          <div class="channel-card">
            <span class="ch-ico" aria-hidden="true">📞</span>
            <div class="ch-txt">
              <strong>+91 85953 85355</strong>
              <small>Direct admissions helpline</small>
            </div>
            <button type="button" class="copy-btn" (click)="copyText('+918595385355', 'phone')">
              {{ copiedKey() === 'phone' ? '✓ Copied' : 'Copy' }}
            </button>
          </div>

          <div class="channel-card">
            <span class="ch-ico" aria-hidden="true">✉️</span>
            <div class="ch-txt">
              <strong>Skillcureacademy&#64;gmail.com</strong>
              <small>Syllabus &amp; corporate tie-ups</small>
            </div>
            <button type="button" class="copy-btn" (click)="copyText('Skillcureacademy@gmail.com', 'email')">
              {{ copiedKey() === 'email' ? '✓ Copied' : 'Copy' }}
            </button>
          </div>

          <a
            href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
            target="_blank"
            rel="noopener noreferrer"
            class="channel-card"
          >
            <span class="ch-ico" aria-hidden="true">🚇</span>
            <div class="ch-txt">
              <strong>Sector 15 Metro Station</strong>
              <small>A-78, Sector 2, Noida</small>
            </div>
            <span class="ch-go">Map ↗</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 2. INTERACTIVE ENQUIRY STUDIO & CAMPUS COMMUTE PLANNER -->
    <section class="sc-section sc-grid-bg">
      <div class="sc-container contact-grid">
        <div class="sc-card form-panel" appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">FREE CAREER CONSULTATION</span>
          <h2>Send Us a Message or Request a Callback</h2>
          <p class="panel-sub">Select a topic and preferred learning mode below for priority routing.</p>

          @if (successMessage()) {
            <div class="success-banner" role="status">
              <div class="s-check" aria-hidden="true">✓</div>
              <div>
                <strong>Message Sent Successfully!</strong>
                <p>{{ successMessage() }}</p>
              </div>
            </div>
          }
          @if (errorMessage()) {
            <div class="sc-alert sc-alert--error" role="alert">{{ errorMessage() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <!-- Interactive Topic Presets -->
            <div class="preset-block">
              <span class="preset-label">Quick Topic Preset:</span>
              <div class="preset-pills">
                @for (topic of quickTopics; track topic) {
                  <button
                    type="button"
                    class="pill"
                    [class.active]="selectedTopic() === topic"
                    (click)="applyTopicPreset(topic)"
                  >
                    {{ topic }}
                  </button>
                }
              </div>
            </div>

            <!-- Visual Preferred Mode Selector -->
            <div class="mode-block">
              <span class="preset-label">Preferred Learning Mode:</span>
              <div class="mode-cards">
                @for (mode of centreModes; track mode.value) {
                  <button
                    type="button"
                    class="mode-btn"
                    [class.active]="form.controls.centrePreference.value === mode.value"
                    (click)="form.patchValue({ centrePreference: mode.value })"
                  >
                    <strong>{{ mode.icon }} {{ mode.label }}</strong>
                    <small>{{ mode.sub }}</small>
                  </button>
                }
              </div>
            </div>

            <div class="two-col">
              <div class="sc-form-group">
                <label for="c-name">Full Name *</label>
                <input id="c-name" type="text" class="sc-input c-input" formControlName="fullName" placeholder="Your full name" />
                @if (isInvalid('fullName')) {
                  <span class="sc-field-error">Full name is required.</span>
                }
              </div>

              <div class="sc-form-group">
                <label for="c-phone">Phone / WhatsApp *</label>
                <input id="c-phone" type="tel" class="sc-input c-input" formControlName="phone" placeholder="+91 98765 43210" />
                @if (isInvalid('phone')) {
                  <span class="sc-field-error">Enter a valid phone number.</span>
                }
              </div>
            </div>

            <div class="two-col">
              <div class="sc-form-group">
                <label for="c-email">Email Address *</label>
                <input id="c-email" type="email" class="sc-input c-input" formControlName="email" placeholder="you@example.com" />
                @if (isInvalid('email')) {
                  <span class="sc-field-error">Enter a valid email address.</span>
                }
              </div>

              <div class="sc-form-group">
                <label for="c-subject">Subject *</label>
                <input id="c-subject" type="text" class="sc-input c-input" formControlName="subject" placeholder="Course enquiry, batch timing, or campus visit" />
                @if (isInvalid('subject')) {
                  <span class="sc-field-error">Please enter a brief subject.</span>
                }
              </div>
            </div>

            <div class="sc-form-group">
              <label for="c-message">Message *</label>
              <textarea id="c-message" rows="3" class="sc-textarea c-input" formControlName="message" placeholder="Tell us about your background, target role, and preferred schedule..."></textarea>
              @if (isInvalid('message')) {
                <span class="sc-field-error">Please enter at least 10 characters.</span>
              }
            </div>

            <label class="consent-row">
              <input type="checkbox" formControlName="consentStatus" />
              <span>I agree to the Terms &amp; Conditions and authorize SkillCure Academy to contact me via call, email, or WhatsApp.</span>
            </label>
            @if (isInvalid('consentStatus')) {
              <span class="sc-field-error">Consent is required to submit this form.</span>
            }

            <button type="submit" class="sc-btn sc-btn--primary submit-btn" [disabled]="submitting()">
              {{ submitting() ? 'Sending Enquiry...' : 'Submit Enquiry →' }}
            </button>
          </form>
        </div>

        <!-- Right Column: Noida Campus Card + Interactive Commute Planner -->
        <aside class="info-stack" id="noida-centre">
          <div class="info-card info-card--navy" appScrollReveal [revealDelay]="70" appTilt3d [maxTilt]="3">
            <div class="campus-top">
              <span class="badge-light">4.8 ★ · 164 Google Reviews</span>
              <span class="campus-pin">SECTOR 15 METRO</span>
            </div>
            <h3>SkillCure Academy — Sector 2, Noida</h3>
            <p class="addr-line">A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301</p>

            <div class="campus-actions">
              <button type="button" class="copy-addr-btn" (click)="copyText('A-78, Below Noida Sector 15 Metro Station, Sector 2, Noida, UP 201301', 'address')">
                {{ copiedKey() === 'address' ? '✓ Address Copied' : '📋 Copy Address' }}
              </button>
              <a
                href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn sc-btn--accent map-cta"
              >
                Open Google Maps ↗
              </a>
            </div>
          </div>

          <div class="sc-card info-card commute-card" appScrollReveal [revealDelay]="130">
            <span class="commute-eyebrow">INTERACTIVE ROUTE PLANNER</span>
            <h3>How to Reach Our Campus</h3>
            <div class="commute-tabs" role="tablist" aria-label="Travel route">
              @for (route of commuteRoutes; track route.key) {
                <button
                  type="button"
                  role="tab"
                  [class.active]="activeRouteKey() === route.key"
                  [attr.aria-selected]="activeRouteKey() === route.key"
                  (click)="activeRouteKey.set(route.key)"
                >
                  {{ route.label }}
                </button>
              }
            </div>

            <div class="route-box">
              <strong>{{ activeRoute().title }}</strong>
              <p>{{ activeRoute().steps }}</p>
              <span class="route-time">⏱ {{ activeRoute().eta }}</span>
            </div>

            <div class="direct-row">
              <a href="tel:+918595385355" class="sc-btn sc-btn--outline">Call +91 85953 85355</a>
              <a
                href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20please%20share%20campus%20directions%20and%20demo%20slots."
                target="_blank"
                rel="noopener noreferrer"
                class="sc-btn sc-btn--whatsapp"
              >
                WhatsApp Desk
              </a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: [`
    .contact-hero { padding: 52px 0 56px; }
    .hero-in { animation: fadeSlide 0.55s ease both; }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .c-hero-top {
      display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 20px; margin-bottom: 28px;
    }
    .c-eyebrow {
      display: inline-block; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em;
      color: #fbbf24; background: rgba(251, 191, 36, 0.14); padding: 5px 12px; border-radius: 999px; margin-bottom: 12px;
    }
    .contact-hero h1 { color: #fff; font-size: clamp(2rem, 3.4vw, 2.85rem); margin-bottom: 10px; }
    .c-amber { color: #fbbf24; }
    .c-lead { color: #cbd5e1; font-size: 1rem; margin: 0; max-width: 620px; }
    .desk-badge {
      display: flex; align-items: center; gap: 12px;
      background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16);
      padding: 12px 16px; border-radius: 14px; color: #fff;
    }
    .live-dot { width: 10px; height: 10px; border-radius: 999px; background: #4ade80; box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.22); }
    .desk-badge strong { display: block; font-size: 0.86rem; }
    .desk-badge small { font-size: 0.76rem; color: #cbd5e1; }

    .channel-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .channel-card {
      background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 15px; padding: 14px 16px; color: #fff;
      display: flex; align-items: center; gap: 12px; transition: background 0.18s ease, transform 0.18s ease;
    }
    .channel-card:hover { background: rgba(255, 255, 255, 0.12); transform: translateY(-2px); }
    .channel-card--wa { border-color: rgba(74, 222, 128, 0.35); background: rgba(22, 163, 74, 0.16); }
    .ch-ico {
      width: 38px; height: 38px; border-radius: 10px; background: rgba(255, 255, 255, 0.12);
      display: grid; place-items: center; font-size: 1.1rem; flex-shrink: 0;
    }
    .ch-txt { min-width: 0; flex: 1; }
    .ch-txt strong { display: block; font-size: 0.84rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ch-txt small { font-size: 0.72rem; color: #cbd5e1; }
    .ch-go { font-weight: 800; color: #fbbf24; font-size: 0.84rem; }
    .copy-btn {
      border: 1px solid rgba(255, 255, 255, 0.25); background: rgba(255, 255, 255, 0.1);
      color: #fff; font-family: inherit; font-size: 0.72rem; font-weight: 700;
      padding: 5px 9px; border-radius: 8px; cursor: pointer; flex-shrink: 0;
    }
    .copy-btn:hover { background: #f59e0b; color: #071738; border-color: #f59e0b; }

    .contact-grid { display: grid; grid-template-columns: 1.18fr 0.82fr; gap: 28px; align-items: start; }
    .form-panel, .info-card { padding: 28px; box-shadow: var(--sc-shadow-md); }
    .panel-sub { margin: 4px 0 18px; font-size: 0.92rem; color: var(--sc-slate-600); }
    .preset-block, .mode-block { margin-bottom: 16px; }
    .preset-label {
      display: block; font-size: 0.74rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.06em; color: var(--sc-slate-500); margin-bottom: 8px;
    }
    .preset-pills { display: flex; flex-wrap: wrap; gap: 7px; }
    .mode-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .mode-btn {
      border: 1px solid var(--sc-border); background: #f8fafc; border-radius: 11px; padding: 10px 12px;
      text-align: left; font-family: inherit; cursor: pointer; transition: all 0.16s ease;
    }
    .mode-btn strong { display: block; font-size: 0.82rem; color: var(--sc-navy); }
    .mode-btn small { font-size: 0.72rem; color: var(--sc-slate-500); }
    .mode-btn.active, .mode-btn:hover {
      border-color: var(--sc-primary); background: #eff6ff; box-shadow: 0 0 0 2px rgba(29, 78, 216, 0.1);
    }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .c-input { background: #f8fafc; border-radius: 11px; }
    .c-input:focus { background: #fff; }
    .consent-row {
      display: flex; gap: 8px; align-items: flex-start; font-size: 0.8rem; color: var(--sc-slate-600);
      background: #f8fafc; border: 1px solid var(--sc-border); padding: 10px 12px; border-radius: 10px;
      margin-bottom: 16px; cursor: pointer;
    }
    .consent-row input { margin-top: 2px; accent-color: var(--sc-primary); }
    .submit-btn { width: 100%; font-size: 0.96rem; }
    .success-banner {
      display: flex; gap: 12px; align-items: flex-start; padding: 14px; border-radius: 12px;
      background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; margin-bottom: 16px;
    }
    .s-check {
      width: 28px; height: 28px; border-radius: 999px; background: #059669; color: #fff;
      font-weight: 800; display: grid; place-items: center; flex-shrink: 0;
    }
    .success-banner p { margin: 2px 0 0; font-size: 0.85rem; }

    .info-stack { display: flex; flex-direction: column; gap: 20px; }
    .info-card--navy {
      background: linear-gradient(145deg, #071738 0%, #0a2463 65%, #163b8c 100%);
      color: #fff; border-radius: 20px;
    }
    .campus-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .badge-light {
      background: rgba(251, 191, 36, 0.16); color: #fbbf24; padding: 4px 10px;
      border-radius: 999px; font-size: 0.72rem; font-weight: 800;
    }
    .campus-pin { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; color: #93c5fd; }
    .info-card--navy h3 { color: #fff; margin-bottom: 8px; }
    .addr-line { color: #cbd5e1; font-size: 0.9rem; margin: 0 0 18px; line-height: 1.55; }
    .campus-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .copy-addr-btn {
      border: 1px solid rgba(255, 255, 255, 0.28); background: rgba(255, 255, 255, 0.12);
      color: #fff; font-family: inherit; font-size: 0.82rem; font-weight: 700;
      padding: 10px 14px; border-radius: 11px; cursor: pointer;
    }
    .map-cta { padding: 10px 16px; font-size: 0.84rem; }

    .commute-eyebrow {
      font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; color: var(--sc-primary); display: block; margin-bottom: 4px;
    }
    .commute-card h3 { margin: 0 0 12px; }
    .commute-tabs {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 4px;
      background: #f1f5f9; border-radius: 11px; margin-bottom: 14px;
    }
    .commute-tabs button {
      border: none; background: transparent; padding: 7px 8px; border-radius: 8px;
      font-family: inherit; font-size: 0.76rem; font-weight: 700; color: var(--sc-slate-600); cursor: pointer;
    }
    .commute-tabs button.active {
      background: #fff; color: var(--sc-navy); box-shadow: var(--sc-shadow-sm);
    }
    .route-box {
      background: #f8fafc; border: 1px solid var(--sc-border); border-radius: 12px; padding: 14px; margin-bottom: 16px;
    }
    .route-box strong { display: block; font-size: 0.9rem; color: var(--sc-navy); margin-bottom: 4px; }
    .route-box p { margin: 0 0 8px; font-size: 0.84rem; color: var(--sc-slate-600); line-height: 1.5; }
    .route-time { font-size: 0.76rem; font-weight: 800; color: #059669; }
    .direct-row { display: flex; flex-wrap: wrap; gap: 10px; }

    @media (max-width: 1020px) {
      .channel-grid { grid-template-columns: repeat(2, 1fr); }
      .contact-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .channel-grid, .two-col, .mode-cards, .commute-tabs { grid-template-columns: 1fr; }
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
  readonly copiedKey = signal<string | null>(null);
  readonly selectedTopic = signal('');
  readonly activeRouteKey = signal<'metro' | 'delhi' | 'noida'>('metro');

  readonly quickTopics = [
    'Free Demo Class',
    'Course Fees & 0% EMI',
    'Weekend Batch Timing',
    'Noida Campus Tour',
    'Placement Support'
  ];

  readonly centreModes = [
    { value: 'Noida Sector 2 (Sec 15 Metro)', icon: '🏛️', label: 'Noida Campus', sub: 'Sector 2 Labs' },
    { value: 'Live Interactive Online', icon: '💻', label: 'Live Online', sub: 'Anywhere in India' },
    { value: 'Online & Offline Hybrid', icon: '🔄', label: 'Hybrid Mode', sub: 'Best of both' }
  ];

  readonly commuteRoutes = [
    {
      key: 'metro' as const,
      label: 'Blue Line Metro',
      title: 'Step Out Directly Below Sector 15 Metro',
      steps: 'Take the Delhi Metro Blue Line to Noida Sector 15 Station. Exit toward A Block, Sector 2 — A-78 SkillCure Academy is a 1-minute walk right below the station.',
      eta: '1 min walk from Metro Gate'
    },
    {
      key: 'delhi' as const,
      label: 'From East Delhi',
      title: 'Quick Commute via DND / Mayur Vihar',
      steps: '2 Metro stops from Mayur Vihar Extension / New Ashok Nagar or 12 mins via DND Flyway & Dadri Road directly into Sector 2.',
      eta: '10–15 mins from East Delhi'
    },
    {
      key: 'noida' as const,
      label: 'From Greater Noida',
      title: 'Via Noida-Greater Noida Expressway / Sec 18',
      steps: 'Connect via Aqua Line -> Blue Line at Sector 51/52 or take Sector 18 route straight to Sector 15 Metro Chowk.',
      eta: '20–30 mins across NCR'
    }
  ];

  readonly activeRoute = computed(
    () => this.commuteRoutes.find((r) => r.key === this.activeRouteKey()) ?? this.commuteRoutes[0]
  );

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
      'Contact SkillCure Academy Noida (A-78, Below Sector 15 Metro Station, Sector 2), call +91 85953 85355, or submit a free enquiry.',
      {
        canonicalPath: '/contact',
        keywords: 'Contact SkillCure Academy, Noida Sector 2 IT Institute, Sector 15 Metro Station Coaching, Book Free Demo Class',
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema('/contact', 'Contact Us'),
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact SkillCure Academy Noida',
            url: 'https://skillcureacademy.com/contact',
          },
        ],
      }
    );
  }

  applyTopicPreset(topic: string): void {
    this.selectedTopic.set(topic);
    this.form.patchValue({ subject: topic });
  }

  copyText(value: string, key: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    this.copiedKey.set(key);
    setTimeout(() => {
      if (this.copiedKey() === key) this.copiedKey.set(null);
    }, 2000);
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
        this.selectedTopic.set('');
        this.form.reset({ centrePreference: 'Noida Sector 2 (Sec 15 Metro)', consentStatus: true });
      },
      error: (err) => {
        this.submitting.set(false);
        if (err.status === 0) {
          this.successMessage.set('Message captured in preview mode! Connect the Spring Boot API to persist enquiries in MySQL.');
          this.selectedTopic.set('');
          this.form.reset({ centrePreference: 'Noida Sector 2 (Sec 15 Metro)', consentStatus: true });
        } else {
          this.errorMessage.set(err?.error?.message || 'Unable to send message right now.');
        }
      }
    });
  }
}
