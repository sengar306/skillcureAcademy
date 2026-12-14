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
      <div class="sc-container footer-grid">
        <div class="footer-brand">
          <div class="brand-row">
            <span class="brand-title">SkillCure Academy</span>
          </div>
          <p class="footer-desc">
            SkillCure Academy is a career-focused IT training institute in Noida offering practical, mentor-led programs in Data Analytics, Data Science, AI + Digital Marketing, SAP S/4HANA, Tally + GST &amp; Design.
          </p>
          <div class="footer-actions">
            <button type="button" class="sc-btn sc-btn--primary" (click)="modal.open()">
              Get Free Consultancy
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

        <div>
          <h4>Our Popular Courses</h4>
          <ul>
            <li><a routerLink="/courses/data-analytics">Data Analytics (with Gen AI)</a></li>
            <li><a routerLink="/courses/data-science">Advance Data Science</a></li>
            <li><a routerLink="/courses/business-analytics">Business Analytics</a></li>
            <li><a routerLink="/courses/digital-marketing">AI + Digital Marketing</a></li>
            <li><a routerLink="/courses/sap-fico">SAP S/4HANA FICO</a></li>
            <li><a routerLink="/courses/tally-gst">Tally + GST</a></li>
          </ul>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/courses">All Courses</a></li>
            <li><a routerLink="/about">About Institute</a></li>
            <li><a routerLink="/placements">Placement Highlights</a></li>
            <li><a routerLink="/placements" fragment="hiring-drives">Hiring Drives</a></li>
            <li><a routerLink="/contact">Contact Us</a></li>
          </ul>
        </div>

        <div>
          <h4>Noida Campus &amp; Support</h4>
          <p class="contact-line"><strong>Address:</strong> A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301</p>
          <p class="contact-line"><strong>Phone:</strong> +91 85953 85355</p>
          <p class="contact-line"><strong>Email:</strong> Skillcureacademy&#64;gmail.com</p>
          <p class="contact-line"><strong>Rating:</strong> 4.8 ★ (164 Google Reviews)</p>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="sc-container bottom-inner">
          <p>© {{ year }} SkillCure Academy Pvt Ltd. All rights reserved.</p>
          <p class="disclaimer">
            100% interview &amp; job assistance with resume building, mock interviews, and 45–60+ monthly hiring drives.
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .sc-footer {
      background: var(--sc-navy);
      color: #cbd5e1;
      padding-top: 64px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
      gap: 36px;
      padding-bottom: 48px;
    }
    .brand-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.35rem;
      font-weight: 800;
      color: #fff;
    }
    .footer-desc {
      margin: 12px 0 20px;
      font-size: 0.92rem;
      color: #94a3b8;
      max-width: 340px;
    }
    .footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    h4 {
      color: #fff;
      font-size: 0.98rem;
      margin-bottom: 14px;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
      font-size: 0.9rem;
    }
    ul a:hover {
      color: #fff;
      text-decoration: underline;
    }
    .contact-line {
      font-size: 0.88rem;
      margin: 0 0 8px;
      color: #94a3b8;
    }
    .contact-line strong {
      color: #e2e8f0;
    }
    .footer-bottom {
      border-top: 1px solid rgba(148, 163, 184, 0.2);
      padding: 18px 0;
      font-size: 0.82rem;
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
      .footer-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    @media (max-width: 600px) {
      .footer-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class FooterComponent {
  readonly modal = inject(EnquiryModalService);
  readonly year = new Date().getFullYear();
}

