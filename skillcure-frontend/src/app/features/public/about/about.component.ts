import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/services/seo.service';
import { EnquiryModalService } from '../../../core/services/enquiry-modal.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/directives/count-up.directive';
import { FALLBACK_TRAINERS } from '../../../core/data/fallback-public-data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, ScrollRevealDirective, CountUpDirective],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container hero-in">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">ABOUT SKILLCURE ACADEMY · GOVT. OF INDIA REGISTERED</span>
        <h1>
          Our #1 Highest Priority is Building Your <span class="sc-gradient-text">Job-Oriented Skills</span>
        </h1>
        <p>
          SkillCure Academy started with a clear goal—to train and educate learners in Data Science, Data Analytics, AI + Digital Marketing, SAP ERP, Tally + GST, and Design with 100% guaranteed job assistance and a 4.8 ★ Google Rating (164 reviews).
        </p>
      </div>
    </section>

    <section class="impact-strip">
      <div class="sc-container sc-impact-board" appScrollReveal>
        <div class="sc-impact-tile">
          <strong [appCountUp]="1200" suffix="+">1,200+</strong>
          <span>STUDENTS PLACED</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="4.8" [decimals]="1" suffix=" ★">4.8 ★</strong>
          <span>164 GOOGLE REVIEWS</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="60" suffix="+">60+</strong>
          <span>MONTHLY HIRING DRIVES</span>
        </div>
        <div class="sc-impact-tile">
          <strong [appCountUp]="14" suffix=" Yrs">14 Yrs</strong>
          <span>MAX MENTOR EXPERIENCE</span>
        </div>
      </div>
    </section>

    <section class="sc-section">
      <div class="sc-container mission-grid">
        <div class="sc-card info-box" appScrollReveal [revealDelay]="40">
          <span class="sc-eyebrow">Our Mission</span>
          <h2>Building Careers, One Skill at a Time</h2>
          <p>
            Provide job-oriented IT training through live &amp; recorded classes, real-time projects, and step-by-step mentorship—so students build real skills and secure the right career opportunities.
          </p>
        </div>
        <div class="sc-card info-box" appScrollReveal [revealDelay]="120">
          <span class="sc-eyebrow">Our Vision</span>
          <h2>A Trusted Leader in IT Education</h2>
          <p>
            Become a trusted leader in IT education and practical training, shaping careers through quality learning, innovation, mock interviews, and 45–60+ monthly hiring drives.
          </p>
        </div>
      </div>
    </section>

    <section class="sc-section sc-grid-bg">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">LEADERSHIP &amp; PRACTITIONER FACULTY</span>
          <h2 class="sc-section-title">Meet Our Founders &amp; Mentors</h2>
          <p class="sc-section-subtitle">
            Guided by Richa Singh (Founder) and Akhilendra Chouhan (Industry Mentor) alongside specialized ERP, Data, and Digital faculty with 7–14 years of experience.
          </p>
        </div>

        <div class="trainers-grid">
          @for (tr of trainers; track tr.id; let idx = $index) {
            <article class="trainer-card sc-card" appScrollReveal [revealDelay]="idx * 70">
              <div class="avatar">{{ tr.fullName.charAt(0) }}</div>
              <h3>{{ tr.fullName }}</h3>
              <p class="headline">{{ tr.headline }}</p>
              <p class="bio">{{ tr.bio }}</p>
              <div class="tags">
                <span class="sc-badge">{{ tr.experienceYears }}+ Yrs Exp</span>
                <span class="sc-badge sc-badge--neutral">{{ tr.specialization }}</span>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="sc-section sc-section--muted">
      <div class="sc-container">
        <div appScrollReveal>
          <span class="sc-eyebrow-line sc-eyebrow-line--left">NOIDA SECTOR 2 (BELOW SECTOR 15 METRO)</span>
          <h2 class="sc-section-title">Campus Facilities &amp; Flexible Learning</h2>
        </div>

        <div class="infra-grid">
          <div class="sc-card infra-item" appScrollReveal [revealDelay]="40">
            <h3>400+ Industry Tools &amp; Labs</h3>
            <p>Hands-on access to Excel, SQL, Power BI, Python, Gen AI tools, SAP ERP systems, and Adobe Creative Suite.</p>
          </div>
          <div class="sc-card infra-item" appScrollReveal [revealDelay]="110">
            <h3>Presentations &amp; Mock Interviews</h3>
            <p>Regular project presentations, ATS resume building, and simulated technical &amp; HR interview practice.</p>
          </div>
          <div class="sc-card infra-item" appScrollReveal [revealDelay]="180">
            <h3>1-Year Access &amp; Backup Classes</h3>
            <p>Live &amp; recorded sessions in online and offline modes with unlimited backup classes for busy schedules.</p>
          </div>
        </div>

        <div class="cta-strip" appScrollReveal [revealDelay]="220">
          <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open('', 'Book a Campus Tour or Counselling Call')">
            Schedule Campus Visit →
          </button>
          <a routerLink="/courses" class="sc-btn sc-btn--outline">Explore Courses</a>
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
    .impact-strip {
      padding: 40px 0 8px;
      background: #fff;
    }
    .mission-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 22px;
    }
    .info-box {
      padding: 28px;
      box-shadow: var(--sc-shadow-sm);
    }
    .info-box h2 {
      font-size: 1.35rem;
      margin-bottom: 10px;
    }
    .info-box p {
      margin: 0;
      color: var(--sc-slate-600);
    }
    .trainers-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .infra-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .trainer-card,
    .infra-item {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .trainer-card:hover,
    .infra-item:hover {
      transform: translateY(-4px);
      box-shadow: var(--sc-shadow-md);
    }
    .avatar {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
      color: #fff;
      font-weight: 800;
      font-size: 1.15rem;
      display: grid;
      place-items: center;
      margin-bottom: 4px;
    }
    .headline {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--sc-primary);
    }
    .bio,
    .infra-item p {
      margin: 0;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
      flex: 1;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .cta-strip {
      margin-top: 32px;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    @media (max-width: 900px) {
      .mission-grid,
      .trainers-grid,
      .infra-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AboutComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly modal = inject(EnquiryModalService);
  readonly trainers = FALLBACK_TRAINERS;

  ngOnInit(): void {
    this.seo.updatePageMeta(
      'About SkillCure Academy',
      'Learn about SkillCure Academy Noida (Sector 2, below Sector 15 Metro Station), our founders, practitioner mentors, and 100% job assistance model.'
    );
  }
}
