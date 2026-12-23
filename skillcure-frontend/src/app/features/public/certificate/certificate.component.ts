import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryFormComponent } from '../../../shared/components/enquiry-form/enquiry-form.component';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-certificate',
  standalone: true,
  imports: [CommonModule, FormsModule, EnquiryFormComponent, ScrollRevealDirective],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container hero-in">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">SKILLCURE ACADEMY CERTIFICATION</span>
        <h1>
          Apply for &amp; Verify Your <span class="sc-gradient-text">SkillCure Certificate</span>
        </h1>
        <p>
          SkillCure Academy (Govt. of India Registered Institute) awards industry-recognized completion and project certificates upon completing your course modules and assessments.
        </p>
      </div>
    </section>

    <section class="sc-section sc-grid-bg">
      <div class="sc-container cert-grid">
        <div class="sc-card cert-panel" appScrollReveal>
          <span class="sc-eyebrow">Credential Verification</span>
          <h2>Verify Certificate</h2>
          <p class="panel-sub">Enter your SkillCure Certificate ID (e.g., <code>SCA-2026-DA-104</code>) to check issuance status or request official employer verification.</p>

          <form (ngSubmit)="verifyCertificate()" class="verify-form">
            <div class="sc-form-group">
              <label for="cert-id">Certificate Number / Student Roll ID *</label>
              <input
                id="cert-id"
                type="text"
                class="sc-input"
                [(ngModel)]="certificateId"
                name="certificateId"
                placeholder="e.g., SCA-2026-DA-104"
                required
              />
            </div>
            <button type="submit" class="sc-btn sc-btn--primary">Verify Certificate →</button>
          </form>

          @if (verifyMessage()) {
            <div class="sc-alert sc-alert--success verify-result" role="status">
              {{ verifyMessage() }}
            </div>
          }

          <div class="cert-preview">
            <div class="cert-mockup">
              <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy Seal" width="46" height="46" class="cert-logo" />
              <div class="cert-top">SKILLCURE ACADEMY PVT LTD · NOIDA</div>
              <h3>Certificate of Completion</h3>
              <p>Awarded for practical project execution, live lab mastery, and placement readiness assessment.</p>
              <div class="cert-sigs">
                <span>Richa Singh<small>Founder</small></span>
                <span>Akhilendra Chouhan<small>Industry Mentor</small></span>
              </div>
            </div>
          </div>
        </div>

        <div class="sc-card cert-panel" appScrollReveal [revealDelay]="100">
          <span class="sc-eyebrow">Student Request</span>
          <h2>Apply for Certificate</h2>
          <p class="panel-sub">Completed your classes and capstone project? Submit your details so our academic desk can issue your digital &amp; printed certificate.</p>
          <app-enquiry-form
            formId="certificate"
            sourceCode="WEBSITE_GENERAL"
            [showRemarks]="true"
            submitLabel="Submit Certificate Request →"
          />
        </div>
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
    .cert-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      align-items: start;
    }
    .cert-panel {
      padding: 28px;
      box-shadow: var(--sc-shadow-md);
    }
    .panel-sub {
      margin: 6px 0 18px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .verify-form {
      margin-bottom: 18px;
    }
    .verify-result {
      margin-top: 12px;
    }
    .cert-preview {
      margin-top: 22px;
    }
    .cert-mockup {
      border: 2px dashed #93c5fd;
      border-radius: 14px;
      padding: 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
      text-align: center;
    }
    .cert-logo {
      display: block;
      margin: 0 auto 8px;
      width: 46px;
      height: 46px;
      object-fit: contain;
    }
    .cert-top {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: var(--sc-primary);
      margin-bottom: 8px;
    }
    .cert-mockup h3 {
      font-size: 1.3rem;
      margin-bottom: 8px;
    }
    .cert-mockup p {
      font-size: 0.86rem;
      color: var(--sc-slate-600);
      margin: 0 0 18px;
    }
    .cert-sigs {
      display: flex;
      justify-content: space-around;
      border-top: 1px solid var(--sc-border);
      padding-top: 12px;
      font-size: 0.84rem;
      font-weight: 700;
    }
    .cert-sigs small {
      display: block;
      font-weight: 500;
      color: var(--sc-slate-500);
    }
    @media (max-width: 900px) {
      .cert-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CertificateComponent implements OnInit {
  private readonly seo = inject(SeoService);

  certificateId = '';
  readonly verifyMessage = signal('');

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'Certificate Verification & Application',
      'Apply for or verify your SkillCure Academy completion certificate.',
      {
        canonicalPath: '/certificate',
        keywords: 'SkillCure Academy Certificate Verification, Verified Tech Certification Noida, SkillCure Alumni Credential',
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema('/certificate', 'Certificate Verification'),
        ],
      }
    );
  }

  verifyCertificate(): void {
    const trimmed = this.certificateId.trim();
    if (!trimmed) return;
    this.verifyMessage.set(
      `Verification request logged for ID "${trimmed}". For instant employer verification, call +91 85953 85355 or email Skillcureacademy@gmail.com.`
    );
  }
}

