import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { Tilt3dDirective } from '../../../shared/directives/tilt-3d.directive';
import { FALLBACK_TRAINERS } from '../../../core/data/fallback-public-data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, ScrollRevealDirective, CountUpDirective, Tilt3dDirective],
  template: `
    <!-- 1. EXECUTIVE DARK INSTITUTIONAL HERO -->
    <section class="about-hero sc-section--dark">
      <div class="sc-container a-hero-grid">
        <div class="hero-in">
          <span class="a-eyebrow">ABOUT SKILLCURE ACADEMY · GOVT. OF INDIA REGISTERED</span>
          <h1>
            Turning Ambition into <span class="a-amber">Verified Tech Careers</span>
          </h1>
          <p class="a-lead">
            SkillCure Academy trains freshers, graduates, and working professionals across Noida &amp; Live Online in Data Science, Data Analytics (Gen AI), AI + Digital Marketing, SAP ERP, Tally + GST, and AWS Cloud.
          </p>
          <div class="a-hero-actions">
            <button
              type="button"
              class="sc-btn sc-btn--accent"
              (click)="modal.open('', 'Book a Campus Tour or Counselling Call')"
            >
              Schedule Campus Visit →
            </button>
            <a routerLink="/courses" class="sc-btn a-glass-btn">Explore All 13 Programs</a>
          </div>
          <div class="a-campus-strip">
            <span>🚇 A-78, Below Noida Sector 15 Metro Station, Sector 2, Noida 201301</span>
          </div>
        </div>

        <div class="a-bento" appTilt3d [maxTilt]="3">
          <div class="a-bento-head">
            <span>ACADEMY TRACK RECORD</span>
            <span class="a-live">● TRUSTED IN DELHI NCR</span>
          </div>
          <div class="a-bento-grid">
            <div class="a-stat">
              <strong [appCountUp]="1200" suffix="+">1,200+</strong>
              <span>LEARNERS PLACED</span>
            </div>
            <div class="a-stat">
              <strong [appCountUp]="4.8" [decimals]="1" suffix=" ★">4.8 ★</strong>
              <span>164 GOOGLE REVIEWS</span>
            </div>
            <div class="a-stat">
              <strong [appCountUp]="60" suffix="+">60+</strong>
              <span>MONTHLY HIRING DRIVES</span>
            </div>
            <div class="a-stat">
              <strong [appCountUp]="14" suffix=" Yrs">14 Yrs</strong>
              <span>MAX FACULTY EXP</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. MISSION, VISION & INTERACTIVE LEARNING MODEL -->
    <section class="sc-section">
      <div class="sc-container philosophy-grid">
        <div class="mv-stack" appScrollReveal revealStyle="left">
          <div class="mv-card mv-card--navy">
            <span class="mv-tag mv-tag--amber">OUR MISSION</span>
            <h2>Building Careers, One Practical Skill at a Time</h2>
            <p>
              Deliver job-oriented IT &amp; business training through live interactive labs, real-world datasets, and 1-on-1 mentorship—so learners gain confidence and secure verifiable job offers.
            </p>
          </div>
          <div class="mv-card sc-card mv-card--teal">
            <span class="mv-tag mv-tag--teal">OUR VISION</span>
            <h2>A Trusted Leader in Outcome-Led Education</h2>
            <p>
              Shape Delhi NCR &amp; India’s tech workforce through 400+ practical tools, regular presentation workshops, mock interview panels, and 45–60+ monthly hiring drives.
            </p>
          </div>
        </div>

        <div class="pillar-explorer sc-card" appScrollReveal revealStyle="right" [revealDelay]="80">
          <span class="sc-eyebrow-line sc-eyebrow-line--left">HOW WE TEACH DIFFERENTLY</span>
          <h2>The SkillCure 4-Pillar Advantage</h2>
          <div class="pillar-tabs" role="tablist" aria-label="SkillCure learning pillars">
            @for (p of pillars; track p.key) {
              <button
                type="button"
                role="tab"
                class="pill"
                [class.active]="activePillarKey() === p.key"
                [attr.aria-selected]="activePillarKey() === p.key"
                (click)="activePillarKey.set(p.key)"
              >
                {{ p.label }}
              </button>
            }
          </div>

          <div class="pillar-panel">
            <span class="pillar-kicker">{{ activePillar().badge }}</span>
            <h3>{{ activePillar().title }}</h3>
            <p>{{ activePillar().description }}</p>
            <ul>
              @for (pt of activePillar().points; track pt) {
                <li><span aria-hidden="true">✓</span> {{ pt }}</li>
              }
            </ul>
          </div>

          <div class="pillar-cta-row">
            <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open('', 'Experience Free Demo Class')">
              Book Free Demo Lab →
            </button>
            <a routerLink="/certificate" class="sc-btn sc-btn--outline">Verify Certificate</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. LEADERSHIP & PRACTITIONER FACULTY -->
    <section class="sc-section sc-grid-bg" id="leadership">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">LEADERSHIP &amp; PRACTITIONER FACULTY</span>
          <h2 class="sc-section-title">Meet Our Founders &amp; Industry Mentors</h2>
          <p class="sc-section-subtitle centered-sub">
            Guided by Richa Singh (Founder) and Akhilendra Chouhan (Lead Industry Mentor) alongside specialized ERP, Data, and Digital Growth faculty.
          </p>
        </div>

        <div class="trainers-grid">
          @for (tr of trainers; track tr.id; let idx = $index) {
            <article class="trainer-card sc-card" appScrollReveal [revealDelay]="idx * 70" appTilt3d [maxTilt]="3">
              <div class="tr-head">
                <img [src]="mentorPhoto(tr.fullName)" [alt]="tr.fullName" class="tr-photo" loading="lazy" />
                <div>
                  <span class="sc-badge">{{ tr.experienceYears }}+ Yrs Exp</span>
                  <h3>{{ tr.fullName }}</h3>
                  <p class="headline">{{ tr.headline }}</p>
                </div>
              </div>
              <p class="bio">{{ tr.bio }}</p>
              <div class="tags">
                <span class="spec-label">Core Focus:</span>
                <span class="spec-text">{{ tr.specialization }}</span>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- 4. NOIDA SECTOR 2 CAMPUS & FACILITIES -->
    <section class="sc-section sc-section--muted">
      <div class="sc-container">
        <div class="center-head" appScrollReveal>
          <span class="sc-eyebrow-line">NOIDA SECTOR 2 · SECTOR 15 METRO</span>
          <h2 class="sc-section-title">Campus Facilities &amp; Flexible Cohort Formats</h2>
        </div>

        <div class="infra-grid">
          <div class="sc-card infra-item infra-item--blue" appScrollReveal [revealDelay]="40">
            <div class="infra-ico" aria-hidden="true">🛠️</div>
            <h3>400+ Industry Tools &amp; Labs</h3>
            <p>Hands-on access to Excel, SQL, Power BI, Python, Gen AI tools, SAP ERP systems, and Adobe Creative Suite.</p>
          </div>
          <div class="sc-card infra-item infra-item--amber" appScrollReveal [revealDelay]="110">
            <div class="infra-ico infra-ico--amber" aria-hidden="true">🎤</div>
            <h3>Presentations &amp; Mock Interviews</h3>
            <p>Regular project presentations, ATS resume building, and simulated technical &amp; HR interview practice.</p>
          </div>
          <div class="sc-card infra-item infra-item--teal" appScrollReveal [revealDelay]="180">
            <div class="infra-ico infra-ico--teal" aria-hidden="true">🎥</div>
            <h3>1-Year Access &amp; Backup Classes</h3>
            <p>Live &amp; recorded sessions in online and offline modes with unlimited backup classes for busy schedules.</p>
          </div>
        </div>

        <div class="campus-banner sc-card" appScrollReveal [revealDelay]="200">
          <div>
            <h3>Visit Our Sector 2, Noida Centre Below Sector 15 Metro</h3>
            <p>Meet mentors in person, inspect our computer labs, and attend a zero-cost trial class.</p>
          </div>
          <div class="cta-strip">
            <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open('', 'Book a Campus Tour or Counselling Call')">
              Schedule Campus Visit →
            </button>
            <a
              href="https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301"
              target="_blank"
              rel="noopener noreferrer"
              class="sc-btn sc-btn--outline"
            >
              Google Maps ↗
            </a>
            <a routerLink="/placements" class="sc-btn sc-btn--outline">Placement Outcomes</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .about-hero { padding: 56px 0 64px; }
    .hero-in { animation: fadeSlide 0.55s ease both; }
    @keyframes fadeSlide {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .a-hero-grid {
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 42px;
      align-items: center;
    }
    .a-eyebrow {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      background: rgba(251, 191, 36, 0.14);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .about-hero h1 {
      color: #fff;
      font-size: clamp(2rem, 3.6vw, 2.9rem);
      font-weight: 800;
      margin-bottom: 14px;
    }
    .a-amber { color: #fbbf24; }
    .a-lead {
      color: #cbd5e1;
      font-size: 1.01rem;
      line-height: 1.62;
      margin: 0 0 24px;
    }
    .a-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .a-glass-btn {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      border-color: rgba(255, 255, 255, 0.25);
    }
    .a-glass-btn:hover { background: rgba(255, 255, 255, 0.2); }
    .a-campus-strip { font-size: 0.82rem; font-weight: 600; color: #93c5fd; }

    .a-bento {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 22px;
      padding: 22px;
      box-shadow: 0 26px 56px -18px rgba(0, 0, 0, 0.48);
    }
    .a-bento-head {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; color: #cbd5e1;
      margin-bottom: 14px;
    }
    .a-live { color: #86efac; }
    .a-bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .a-stat {
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      padding: 20px 16px;
      text-align: center;
    }
    .a-stat strong {
      display: block;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.7rem;
      color: #fbbf24;
      margin-bottom: 3px;
    }
    .a-stat span {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      color: #e2e8f0;
    }

    .philosophy-grid {
      display: grid;
      grid-template-columns: 0.92fr 1.08fr;
      gap: 28px;
      align-items: stretch;
    }
    .mv-stack { display: flex; flex-direction: column; gap: 18px; }
    .mv-card {
      padding: 26px;
      border-radius: 18px;
      flex: 1;
    }
    .mv-card--navy {
      background: linear-gradient(145deg, #071738 0%, #0a2463 100%);
      color: #e2e8f0;
    }
    .mv-card--navy h2 { color: #fff; font-size: 1.28rem; margin-bottom: 8px; }
    .mv-card--navy p { margin: 0; font-size: 0.92rem; line-height: 1.58; }
    .mv-card--teal { border-top: 4px solid #0d9488; }
    .mv-card--teal h2 { font-size: 1.28rem; margin-bottom: 8px; }
    .mv-card--teal p { margin: 0; font-size: 0.92rem; color: var(--sc-slate-600); line-height: 1.58; }
    .mv-tag {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .mv-tag--amber { background: rgba(251, 191, 36, 0.16); color: #fbbf24; }
    .mv-tag--teal { background: #ccfbf1; color: #0f766e; }

    .pillar-explorer {
      padding: 28px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: var(--sc-shadow-md);
    }
    .pillar-explorer h2 { font-size: 1.45rem; }
    .pillar-tabs { display: flex; flex-wrap: wrap; gap: 7px; }
    .pillar-panel {
      background: #f8fafc;
      border: 1px solid var(--sc-border);
      border-radius: 14px;
      padding: 18px 20px;
      flex: 1;
    }
    .pillar-kicker {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--sc-primary);
    }
    .pillar-panel h3 { font-size: 1.12rem; margin: 4px 0 6px; }
    .pillar-panel p { margin: 0 0 12px; font-size: 0.9rem; color: var(--sc-slate-600); }
    .pillar-panel ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
      font-size: 0.88rem;
      color: var(--sc-navy);
      font-weight: 600;
    }
    .pillar-panel li { display: flex; gap: 8px; }
    .pillar-panel li span { color: #059669; font-weight: 800; }
    .pillar-cta-row { display: flex; flex-wrap: wrap; gap: 10px; }

    .trainers-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
    .trainer-card {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .trainer-card:hover,
    .infra-item:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .tr-head { display: flex; align-items: center; gap: 14px; }
    .tr-photo {
      width: 68px;
      height: 68px;
      border-radius: 16px;
      object-fit: cover;
      object-position: center top;
      border: 2px solid #dbeafe;
      flex-shrink: 0;
    }
    .tr-head h3 { margin: 6px 0 2px; font-size: 1.1rem; }
    .headline { margin: 0; font-size: 0.84rem; font-weight: 600; color: var(--sc-primary); }
    .bio { margin: 0; font-size: 0.9rem; color: var(--sc-slate-600); flex: 1; line-height: 1.55; }
    .tags {
      padding-top: 10px;
      border-top: 1px solid var(--sc-border);
      font-size: 0.8rem;
      color: var(--sc-slate-700);
    }
    .spec-label { font-weight: 800; color: var(--sc-navy); margin-right: 4px; }

    .infra-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
    .infra-item {
      padding: 24px;
      border-top: 3.5px solid #1d4ed8;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .infra-item--amber { border-top-color: #f59e0b; }
    .infra-item--teal { border-top-color: #0d9488; }
    .infra-ico {
      width: 42px; height: 42px; border-radius: 11px;
      background: var(--sc-primary-soft); font-size: 1.2rem;
      display: grid; place-items: center; margin-bottom: 4px;
    }
    .infra-ico--amber { background: #fef3c7; }
    .infra-ico--teal { background: #ccfbf1; }
    .infra-item p { margin: 0; font-size: 0.9rem; color: var(--sc-slate-600); }

    .campus-banner {
      margin-top: 26px;
      padding: 26px 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
    }
    .campus-banner h3 { font-size: 1.2rem; margin-bottom: 4px; }
    .campus-banner p { margin: 0; font-size: 0.9rem; color: var(--sc-slate-600); }
    .cta-strip { display: flex; gap: 10px; flex-wrap: wrap; }

    @media (max-width: 960px) {
      .a-hero-grid, .philosophy-grid, .trainers-grid, .infra-grid {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 540px) {
      .a-bento-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AboutComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);
  readonly trainers = FALLBACK_TRAINERS;

  readonly activePillarKey = signal<'labs' | 'backup' | 'mocks' | 'drives'>('labs');

  readonly pillars = [
    {
      key: 'labs' as const,
      label: '400+ Tools Labs',
      badge: 'HANDS-ON LEARNING',
      title: 'Learn by Building 15+ Corporate Capstones',
      description: 'Instead of theoretical slide decks, learners work daily on real business datasets, financial models, ERP configs, and live ad accounts.',
      points: [
        'Small cohort sizes with direct mentor desk support',
        'Dedicated Noida computer labs & screen-shared online workshops',
        'GitHub, Power BI, and digital marketing portfolio publication'
      ]
    },
    {
      key: 'backup' as const,
      label: '1-Yr Unlimited Backup',
      badge: 'FLEXIBLE SCHEDULES',
      title: 'Never Miss a Topic with Repeat Backup Sessions',
      description: 'Whether you are a college student or working full-time, switch modes or repeat modules across batches for 1 full year.',
      points: [
        'HD session recordings uploaded after every live lecture',
        'Unlimited live doubt & repeat backup sessions',
        'Seamless switching between Noida Offline & Live Online'
      ]
    },
    {
      key: 'mocks' as const,
      label: 'Presentations & Mocks',
      badge: 'INTERVIEW CONFIDENCE',
      title: 'Weekly Presentations & Technical Mock Panels',
      description: 'Praised in our 164+ Google reviews: students regularly present capstones to mentors and practice SQL, tech, and HR rounds.',
      points: [
        'ATS-optimized resume & LinkedIn profile clinic',
        '1-on-1 mock technical + HR interview scorecards',
        'Communication & presentation fluency drills'
      ]
    },
    {
      key: 'drives' as const,
      label: '45–60+ Hiring Drives',
      badge: 'CAREER OUTCOMES',
      title: 'Structured Job Assistance Across 500+ Partners',
      description: 'Once projects and mock panels are cleared, our Noida placement team connects candidates with NCR & pan-India hiring drives.',
      points: [
        '1,200+ alumni placed with ₹6.5 LPA avg & ₹12 LPA top package',
        '45–60+ monthly curated openings across Data, SAP & Digital',
        'Dedicated placement assistance for 1 year post-completion'
      ]
    }
  ];

  readonly activePillar = computed(
    () => this.pillars.find((p) => p.key === this.activePillarKey()) ?? this.pillars[0]
  );

  mentorPhoto(fullName: string): string {
    const n = fullName.toLowerCase();
    if (n.includes('richa')) return '/assets/mentors/richa-singh.jpg';
    if (n.includes('akhilendra')) return '/assets/mentors/akhilendra-chouhan.jpg';
    if (n.includes('erp') || n.includes('sap') || n.includes('finance')) return '/assets/mentors/vikramaditya-nair.jpg';
    return '/assets/mentors/ananya-deshmukh.jpg';
  }

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'About SkillCure Academy',
      'Learn about SkillCure Academy Noida (Sector 2, below Sector 15 Metro Station), our founders, practitioner mentors, and 100% job assistance model.',
      {
        canonicalPath: '/about',
        keywords: 'About SkillCure Academy, IT Coaching Institute Noida Sector 2, Sector 15 Metro Tech Institute, SkillCure Mentors',
        structuredData: [
          this.seo.buildOrganizationSchema(),
          this.seo.buildBreadcrumbSchema('/about', 'About Us'),
        ],
      }
    );
  }
}
