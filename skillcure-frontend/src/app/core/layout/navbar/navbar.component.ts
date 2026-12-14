import { Component, ElementRef, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PublicApiService } from '../../services/public-api.service';
import { EnquiryModalService } from '../../services/enquiry-modal.service';
import { CourseSummary } from '../../../shared/models/public.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="sc-navbar" [class.sc-navbar--scrolled]="isScrolled()">
      <div class="sc-container nav-inner">
        <!-- Logo Left -->
        <a routerLink="/" class="brand" (click)="closeAllMenus()">
          <svg class="brand-mark" viewBox="0 0 38 38" width="36" height="36" aria-hidden="true">
            <path d="M19 3L33 17L19 31L5 17L19 3Z" fill="#2563eb"/>
            <path d="M19 3L26 10L19 17L12 10L19 3Z" fill="#0f172a"/>
            <path d="M19 21L24 26L19 31L14 26L19 21Z" fill="#0f172a"/>
          </svg>
          <div class="brand-text">
            <span class="brand-name">SkillCure</span>
            <span class="brand-tagline">Noida's Career Launchpad</span>
          </div>
        </a>

        <!-- Centered Navigation Links -->
        <nav class="nav-links" [class.nav-links--open]="mobileOpen()" aria-label="Main navigation">
          <div
            class="nav-item has-dropdown"
            (mouseenter)="openOnHover('courses')"
            (mouseleave)="scheduleClose()"
          >
            <button
              type="button"
              class="nav-trigger"
              (click)="toggleDropdown('courses')"
              [class.active]="openDropdown() === 'courses'"
            >
              Courses <span class="chevron">▾</span>
            </button>
            <span class="nav-underline"></span>

            @if (openDropdown() === 'courses') {
              <div class="dropdown-menu dropdown-menu--wide">
                <div class="dropdown-col">
                  <div class="dropdown-heading">Popular Programs</div>
                  @for (c of popularCourses(); track c.slug) {
                    <a [routerLink]="['/courses', c.slug]" class="dropdown-link" (click)="closeAllMenus()">
                      <strong>{{ c.title }}</strong>
                      <small>{{ c.duration }} · {{ c.categoryName }}</small>
                    </a>
                  }
                </div>
                <div class="dropdown-col dropdown-col--side">
                  <div class="dropdown-heading">Browse by Track</div>
                  <a routerLink="/courses" [queryParams]="{ category: 'data-ai' }" class="dropdown-simple" (click)="closeAllMenus()">Data &amp; AI</a>
                  <a routerLink="/courses" [queryParams]="{ category: 'digital-creative' }" class="dropdown-simple" (click)="closeAllMenus()">AI + Digital &amp; Design</a>
                  <a routerLink="/courses" [queryParams]="{ category: 'sap-accounting' }" class="dropdown-simple" (click)="closeAllMenus()">SAP FICO, MM &amp; Tally + GST</a>
                  <a routerLink="/courses" [queryParams]="{ category: 'cloud-engineering' }" class="dropdown-simple" (click)="closeAllMenus()">AWS Cloud Engineering</a>
                  <a routerLink="/courses" [queryParams]="{ category: 'career-communication' }" class="dropdown-simple" (click)="closeAllMenus()">English Spoken &amp; Personality</a>
                  <a routerLink="/courses" class="dropdown-view-all" (click)="closeAllMenus()">View All 13 Courses →</a>
                </div>
              </div>
            }
          </div>

          <div
            class="nav-item has-dropdown"
            (mouseenter)="openOnHover('centres')"
            (mouseleave)="scheduleClose()"
          >
            <button
              type="button"
              class="nav-trigger"
              (click)="toggleDropdown('centres')"
              [class.active]="openDropdown() === 'centres'"
            >
              Centres <span class="chevron">▾</span>
            </button>
            <span class="nav-underline nav-underline--blue"></span>

            @if (openDropdown() === 'centres') {
              <div class="dropdown-menu">
                <a routerLink="/" fragment="explore-centres" class="dropdown-link" (click)="closeAllMenus()">
                  <strong>Noida Sector 2 Campus</strong>
                  <small>A-78, Below Noida Sector 15 Metro Station</small>
                </a>
                <a routerLink="/courses" [queryParams]="{ mode: 'Online' }" class="dropdown-link" (click)="closeAllMenus()">
                  <strong>Live &amp; Recorded Online</strong>
                  <small>1-year access &amp; unlimited backup classes</small>
                </a>
                <a routerLink="/contact" class="dropdown-link" (click)="closeAllMenus()">
                  <strong>Get Free Consultancy</strong>
                  <small>Call / WhatsApp +91 85953 85355</small>
                </a>
              </div>
            }
          </div>

          <div class="nav-item">
            <a routerLink="/placements" fragment="hiring-drives" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              Hiring Drives
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/placements" class="nav-link" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeAllMenus()">
              Placement Highlights
            </a>
            <span class="nav-underline"></span>
          </div>

          <div
            class="nav-item has-dropdown"
            (mouseenter)="openOnHover('more')"
            (mouseleave)="scheduleClose()"
          >
            <button
              type="button"
              class="nav-trigger"
              (click)="toggleDropdown('more')"
              [class.active]="openDropdown() === 'more'"
            >
              More <span class="chevron">▾</span>
            </button>
            <span class="nav-underline"></span>

            @if (openDropdown() === 'more') {
              <div class="dropdown-menu dropdown-menu--right">
                <a routerLink="/about" class="dropdown-simple" (click)="closeAllMenus()">About SkillCure Academy</a>
                <a routerLink="/" fragment="how-it-works" class="dropdown-simple" (click)="closeAllMenus()">How It Works</a>
                <a routerLink="/" fragment="upcoming-batches" class="dropdown-simple" (click)="closeAllMenus()">Upcoming Batches</a>
                <a routerLink="/" fragment="faqs" class="dropdown-simple" (click)="closeAllMenus()">FAQs</a>
                <a routerLink="/contact" class="dropdown-simple" (click)="closeAllMenus()">Contact &amp; Directions</a>
              </div>
            }
          </div>

          <button type="button" class="sc-btn sc-btn--primary mobile-cta" (click)="openEnquiry()">
            Get Free Consultancy
          </button>
        </nav>

        <!-- Right CTA + Mobile Toggle -->
        <div class="nav-right">
          <button type="button" class="sc-btn sc-btn--primary nav-cta" (click)="openEnquiry()">
            Enquire Now →
          </button>

          <button
            type="button"
            class="mobile-toggle"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Toggle navigation menu"
            [attr.aria-expanded]="mobileOpen()"
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .sc-navbar {
      position: sticky;
      top: 0;
      z-index: 900;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(226, 232, 240, 0.8);
      transition: box-shadow 0.25s ease, background 0.25s ease;
    }
    .sc-navbar--scrolled {
      background: rgba(255, 255, 255, 0.98);
      box-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.12);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 76px;
      gap: 20px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .brand-mark {
      transition: transform 0.25s ease;
    }
    .brand:hover .brand-mark {
      transform: rotate(12deg) scale(1.04);
    }
    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.05;
    }
    .brand-name {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.38rem;
      font-weight: 800;
      color: var(--sc-navy);
      letter-spacing: -0.03em;
    }
    .brand-tagline {
      font-size: 0.67rem;
      font-weight: 600;
      color: var(--sc-slate-500);
    }
    .nav-links {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 28px;
      flex: 1;
    }
    .nav-item {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .nav-link,
    .nav-trigger {
      background: none;
      border: none;
      font-family: inherit;
      font-size: 0.94rem;
      font-weight: 500;
      color: var(--sc-navy);
      cursor: pointer;
      padding: 8px 4px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      transition: color 0.15s ease;
    }
    .nav-link:hover,
    .nav-trigger:hover,
    .nav-trigger.active,
    .nav-link.is-active {
      color: var(--sc-primary);
    }
    .chevron {
      font-size: 0.72rem;
      opacity: 0.75;
    }
    .nav-underline {
      height: 2px;
      width: 24px;
      border-radius: 2px;
      background: var(--sc-navy);
      opacity: 0;
      transform: scaleX(0.4);
      transition: all 0.2s ease;
    }
    .nav-underline--blue {
      background: var(--sc-primary);
    }
    .nav-item:hover .nav-underline,
    .nav-link.is-active + .nav-underline {
      opacity: 1;
      transform: scaleX(1);
    }
    .dropdown-menu {
      position: absolute;
      top: calc(100% + 10px);
      left: 0;
      min-width: 280px;
      background: #fff;
      border: 1px solid var(--sc-border);
      border-radius: 14px;
      box-shadow: 0 22px 44px -12px rgba(15, 23, 42, 0.2);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      z-index: 920;
      animation: dropFade 0.18s ease-out;
    }
    .dropdown-menu::before {
      content: '';
      position: absolute;
      top: -14px;
      left: 0;
      right: 0;
      height: 14px;
    }
    @keyframes dropFade {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .dropdown-menu--wide {
      min-width: 540px;
      flex-direction: row;
      gap: 16px;
      padding: 16px;
    }
    .dropdown-menu--right {
      left: auto;
      right: 0;
      min-width: 240px;
    }
    .dropdown-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .dropdown-col--side {
      border-left: 1px solid var(--sc-border);
      padding-left: 16px;
    }
    .dropdown-heading {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--sc-slate-500);
      padding: 4px 10px 6px;
    }
    .dropdown-link {
      display: flex;
      flex-direction: column;
      padding: 8px 10px;
      border-radius: 9px;
      transition: background 0.15s ease;
    }
    .dropdown-link strong {
      font-size: 0.9rem;
      color: var(--sc-navy);
    }
    .dropdown-link small {
      font-size: 0.77rem;
      color: var(--sc-slate-500);
    }
    .dropdown-link:hover,
    .dropdown-simple:hover {
      background: var(--sc-primary-soft);
    }
    .dropdown-simple {
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 0.89rem;
      font-weight: 500;
      color: var(--sc-slate-700);
    }
    .dropdown-view-all {
      margin-top: auto;
      padding: 8px 10px;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--sc-primary);
    }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .nav-cta {
      padding: 10px 18px;
      font-size: 0.88rem;
      white-space: nowrap;
      min-height: 40px;
    }
    .mobile-cta {
      display: none;
    }
    .mobile-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: #fff;
      border: 1px solid var(--sc-border);
      border-radius: 9px;
      padding: 9px;
      cursor: pointer;
    }
    .mobile-toggle span {
      display: block;
      width: 22px;
      height: 2px;
      background: var(--sc-navy);
    }
    @media (max-width: 1024px) {
      .nav-links {
        gap: 16px;
      }
    }
    @media (max-width: 960px) {
      .mobile-toggle {
        display: flex;
      }
      .nav-cta {
        display: none;
      }
      .mobile-cta {
        display: inline-flex;
        margin-top: 8px;
      }
      .nav-links {
        display: none;
        position: fixed;
        top: 76px;
        left: 0;
        right: 0;
        bottom: 0;
        background: #fff;
        flex-direction: column;
        align-items: stretch;
        justify-content: flex-start;
        padding: 20px;
        gap: 10px;
        overflow-y: auto;
      }
      .nav-links--open {
        display: flex;
      }
      .nav-item {
        align-items: stretch;
      }
      .nav-underline {
        display: none;
      }
      .dropdown-menu,
      .dropdown-menu--wide {
        position: static;
        min-width: 100%;
        box-shadow: none;
        border: 1px solid var(--sc-border);
        flex-direction: column;
        margin-top: 6px;
      }
      .dropdown-col--side {
        border-left: none;
        border-top: 1px solid var(--sc-border);
        padding-left: 0;
        padding-top: 10px;
      }
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly api = inject(PublicApiService);
  private readonly modal = inject(EnquiryModalService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private closeTimer?: ReturnType<typeof setTimeout>;

  readonly popularCourses = signal<CourseSummary[]>([]);
  readonly openDropdown = signal<'courses' | 'centres' | 'more' | null>(null);
  readonly mobileOpen = signal(false);
  readonly isScrolled = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled.set(window.scrollY > 18);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.hostRef.nativeElement.contains(event.target as Node)) {
      this.openDropdown.set(null);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeAllMenus();
  }

  ngOnInit(): void {
    this.api.getCourses({ popularOnly: true }).subscribe((list) => {
      this.popularCourses.set(list.slice(0, 6));
    });
  }

  ngOnDestroy(): void {
    this.clearCloseTimer();
  }

  openOnHover(name: 'courses' | 'centres' | 'more'): void {
    if (window.innerWidth <= 960) return;
    this.clearCloseTimer();
    this.openDropdown.set(name);
  }

  scheduleClose(): void {
    if (window.innerWidth <= 960) return;
    this.clearCloseTimer();
    this.closeTimer = setTimeout(() => {
      this.openDropdown.set(null);
    }, 150);
  }

  toggleDropdown(name: 'courses' | 'centres' | 'more'): void {
    this.clearCloseTimer();
    this.openDropdown.set(this.openDropdown() === name ? null : name);
  }

  closeAllMenus(): void {
    this.clearCloseTimer();
    this.openDropdown.set(null);
    this.mobileOpen.set(false);
  }

  openEnquiry(): void {
    this.closeAllMenus();
    this.modal.open();
  }

  private clearCloseTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }
}
