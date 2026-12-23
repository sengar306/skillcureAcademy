import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnquiryModalService } from '../../services/enquiry-modal.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="sc-footer">
      <!-- Top Brand & Contact Row -->
      <div class="sc-container footer-top">
        <div class="footer-brand">
          <a routerLink="/" class="footer-brand-lockup">
            <span class="footer-logo-badge">
              <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="34" height="34" />
            </span>
            <div>
              <div class="brand-title">SkillCure Academy</div>
              <span class="brand-tagline">Govt. of India Registered Institute</span>
            </div>
          </a>
          <p class="footer-desc">
            SkillCure Academy is a career-focused training institute in Noida offering practical, industry-ready programs in Data Analytics, Data Science, Digital Marketing, SAP, Tally + GST, and Design guided by expert mentors.
          </p>
          <div class="footer-actions">
            <button type="button" class="sc-btn sc-btn--accent" (click)="modal.open('', 'Book a Free Demo Class')">
              Book Free Demo Class
            </button>
            <a
              href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20I%20would%20like%20course%20and%20batch%20details."
              target="_blank"
              rel="noopener noreferrer"
              class="sc-btn sc-btn--whatsapp"
            >
              WhatsApp Us
            </a>
          </div>
        </div>

        <div class="footer-contact-box">
          <h4>Noida Campus &amp; Support</h4>
          <p class="contact-line"><strong>Phone:</strong> +91-8595385355</p>
          <p class="contact-line"><strong>Address:</strong> A-78, below Noida Sector 15 metro station, A Block, Sector 2, Noida, Uttar Pradesh 201301</p>
          <p class="contact-line"><strong>Email:</strong> Skillcureacademy&#64;gmail.com</p>
          <p class="contact-line"><strong>Rating:</strong> 4.8 ★ (164 Google Reviews)</p>
        </div>
      </div>

      <!-- Dotted Divider Section: Our Popular Courses (2 cols) + Policies (1 col) matching screenshot -->
      <div class="sc-container">
        <div class="footer-links-band">
          <div class="popular-courses-block">
            <h4>Our Popular Courses</h4>
            <div class="courses-two-col">
              <ul class="chevron-list">
                <li><a routerLink="/courses/data-science"><span class="chev">›</span> Best Data Science Course in Noida</a></li>
                <li><a routerLink="/courses/data-analytics"><span class="chev">›</span> Best Data Analytics Course in Noida</a></li>
                <li><a routerLink="/courses/digital-marketing"><span class="chev">›</span> Best Digital Marketing Course in Noida</a></li>
                <li><a routerLink="/courses/graphic-designing"><span class="chev">›</span> Best Graphic Design Course in Noida</a></li>
                <li><a routerLink="/courses/sap-fico"><span class="chev">›</span> Best SAP FICO Course in Noida</a></li>
              </ul>
              <ul class="chevron-list">
                <li><a routerLink="/courses/sap-mm"><span class="chev">›</span> Best SAP MM Course in Noida</a></li>
                <li><a routerLink="/courses/tally-gst"><span class="chev">›</span> Best Tally + GST Course in Noida</a></li>
                <li><a routerLink="/courses/english-spoken-personality-development"><span class="chev">›</span> Best English Spoken Course in Noida</a></li>
                <li><a routerLink="/courses/business-analytics"><span class="chev">›</span> Best Business Analytics Course in Noida</a></li>
                <li><a routerLink="/courses/aws"><span class="chev">›</span> AWS Cloud Course in Noida</a></li>
              </ul>
            </div>
          </div>

          <div class="policies-block">
            <h4>Policies</h4>
            <ul class="chevron-list">
              <li><a routerLink="/privacy-policy"><span class="chev">›</span> Privacy Policy</a></li>
              <li><a routerLink="/refund-policy"><span class="chev">›</span> Refund Policy</a></li>
              <li><a routerLink="/terms-and-conditions"><span class="chev">›</span> Terms and Conditions</a></li>
              <li><a routerLink="/placements"><span class="chev">›</span> Placement Highlights</a></li>
              <li><a routerLink="/certificate"><span class="chev">›</span> Certificate</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="sc-container bottom-inner">
          <p>Copyright © {{ year }} SkillCure Academy Pvt Ltd, All Rights Reserved.</p>
          <p class="disclaimer">
            100% interview &amp; job assistance with resume building, mock interviews, and 45–60+ monthly hiring drives.
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .sc-footer {
      background: linear-gradient(180deg, #071738 0%, #040e24 100%);
      color: #e2e8f0;
      padding-top: 56px;
    }
    .footer-top {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 36px;
      padding-bottom: 36px;
    }
    .footer-brand-lockup {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
    }
    .footer-logo-badge {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: #ffffff;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
      flex-shrink: 0;
    }
    .footer-logo-badge img {
      width: 34px;
      height: 34px;
      object-fit: contain;
    }
    .brand-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.45rem;
      font-weight: 800;
      color: #fff;
      line-height: 1.1;
    }
    .brand-tagline {
      display: block;
      font-size: 0.74rem;
      font-weight: 600;
      color: #93c5fd;
      margin-top: 2px;
    }
    .footer-desc {
      margin: 12px 0 20px;
      font-size: 0.94rem;
      color: #cbd5e1;
      max-width: 480px;
    }
    .footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .footer-contact-box h4,
    .popular-courses-block h4,
    .policies-block h4 {
      color: #fff;
      font-size: 1.25rem;
      font-weight: 800;
      margin: 0 0 16px;
    }
    .contact-line {
      font-size: 0.91rem;
      margin: 0 0 9px;
      color: #cbd5e1;
    }
    .contact-line strong {
      color: #fff;
    }
    .footer-links-band {
      border-top: 1px dotted rgba(203, 213, 225, 0.35);
      border-bottom: 1px dotted rgba(203, 213, 225, 0.35);
      padding: 34px 0;
      display: grid;
      grid-template-columns: 2.1fr 0.9fr;
      gap: 36px;
      align-items: start;
    }
    .courses-two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px 28px;
    }
    .chevron-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
      font-size: 0.94rem;
    }
    .chevron-list a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #e2e8f0;
      transition: color 0.15s ease, transform 0.15s ease;
    }
    .chevron-list a:hover {
      color: #fbbf24;
      transform: translateX(3px);
    }
    .chev {
      color: #f59e0b;
      font-weight: 800;
      font-size: 1.1rem;
      line-height: 1;
    }
    .footer-bottom {
      padding: 20px 0;
      font-size: 0.84rem;
      color: #94a3b8;
    }
    .bottom-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
    }
    .bottom-inner p {
      margin: 0;
    }
    .disclaimer {
      max-width: 680px;
    }
    @media (max-width: 960px) {
      .footer-top,
      .footer-links-band {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 640px) {
      .courses-two-col {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class FooterComponent {
  readonly modal = inject(EnquiryModalService);
  readonly year = new Date().getFullYear();
}
