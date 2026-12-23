import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';

interface PolicyDoc {
  eyebrow: string;
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

const POLICIES: Record<string, PolicyDoc> = {
  privacy: {
    eyebrow: 'LEGAL & DATA PROTECTION',
    title: 'Privacy Policy',
    updated: 'SkillCure Academy Pvt Ltd · Noida, UP',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you submit an enquiry, free career consultancy request, or contact form on SkillCure Academy, we collect your name, phone/WhatsApp number, email address, course interest, and optional remarks solely to provide academic counselling and batch updates.'
      },
      {
        heading: '2. Communication Consent',
        body: 'We contact prospective learners via phone, email, or WhatsApp only when explicit communication consent is provided on our forms. You may opt out at any time by emailing Skillcureacademy@gmail.com or messaging +91 85953 85355.'
      },
      {
        heading: '3. Data Security & Usage',
        body: 'Learner enquiries and records are never sold to third-party marketers. Information is used strictly for course counselling, admissions, training delivery, and placement support.'
      }
    ]
  },
  refund: {
    eyebrow: 'ADMISSIONS & FEE POLICY',
    title: 'Refund Policy',
    updated: 'SkillCure Academy Pvt Ltd · Noida, UP',
    sections: [
      {
        heading: '1. Transparent Fee & Demo Counselling',
        body: 'Prospective learners are encouraged to attend a free career consultancy session and review the full course curriculum before enrolling at SkillCure Academy.'
      },
      {
        heading: '2. Batch Transfers & Backup Classes',
        body: 'Enrolled learners receive 1-year course access and unlimited backup classes. Batch reschedule or mode-switch requests (Online ↔ Offline Noida) are accommodated subject to seat availability.'
      },
      {
        heading: '3. Fee Refund Requests',
        body: 'Any formal refund or adjustment request must be submitted in writing to Skillcureacademy@gmail.com with enrollment receipt details and is reviewed by the Noida academic administration team per the signed admission terms.'
      }
    ]
  },
  terms: {
    eyebrow: 'WEBSITE & TRAINING TERMS',
    title: 'Terms and Conditions',
    updated: 'SkillCure Academy Pvt Ltd · Noida, UP',
    sections: [
      {
        heading: '1. Training & Access',
        body: 'Course materials, recorded sessions, and project datasets provided by SkillCure Academy are licensed for individual student learning only and may not be redistributed commercially.'
      },
      {
        heading: '2. Placement Assistance',
        body: 'SkillCure Academy provides 100% interview & placement assistance including resume workshops, project presentations, mock interviews, and partner hiring drives. Final job selection depends on assessment readiness and employer criteria.'
      },
      {
        heading: '3. Contact & Jurisdiction',
        body: 'For any questions regarding these terms, contact SkillCure Academy at A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, Uttar Pradesh 201301 or +91 85953 85355.'
      }
    ]
  }
};

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">{{ doc().eyebrow }}</span>
        <h1>{{ doc().title }}</h1>
        <p>{{ doc().updated }}</p>
      </div>
    </section>

    <section class="sc-section">
      <div class="sc-container policy-wrap">
        <div class="sc-card policy-card">
          @for (sec of doc().sections; track sec.heading) {
            <div class="policy-block">
              <h2>{{ sec.heading }}</h2>
              <p>{{ sec.body }}</p>
            </div>
          }
          <div class="policy-actions">
            <a routerLink="/contact" class="sc-btn sc-btn--primary">Contact Admissions Desk</a>
            <a routerLink="/courses" class="sc-btn sc-btn--outline">Explore Courses</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .policy-wrap {
      max-width: 860px;
    }
    .policy-card {
      padding: 32px;
      box-shadow: var(--sc-shadow-md);
    }
    .policy-block {
      margin-bottom: 24px;
    }
    .policy-block h2 {
      font-size: 1.2rem;
      margin-bottom: 8px;
    }
    .policy-block p {
      margin: 0;
      color: var(--sc-slate-600);
    }
    .policy-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      padding-top: 12px;
      border-top: 1px solid var(--sc-border);
    }
  `]
})
export class PolicyComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly doc = signal<PolicyDoc>(POLICIES['privacy']);

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const key = (d['policyKey'] as string) || 'privacy';
      const selected = POLICIES[key] ?? POLICIES['privacy'];
      this.doc.set(selected);
      const pathMap: Record<string, string> = {
        privacy: '/privacy-policy',
        refund: '/refund-policy',
        terms: '/terms-and-conditions',
      };
      const canonicalPath = pathMap[key] ?? '/privacy-policy';
      this.seo.updatePageMeta(selected.title, selected.sections[0].body, {
        canonicalPath,
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema(canonicalPath, selected.title),
        ],
      });
    });
  }
}

