import { Component, ElementRef, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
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
        <!-- SkillCure Academy Brand Lockup (matches uploaded header screenshot) -->
        <a routerLink="/" class="brand" (click)="closeAllMenus()">
          <svg class="brand-mark" viewBox="0 0 44 40" width="40" height="36" aria-hidden="true">
            <path d="M22 4L40 13L22 22L4 13L22 4Z" fill="#0f2b5b"/>
            <path d="M10 17.5V27.5C10 29.8 15.4 33 22 33C28.6 33 34 29.8 34 27.5V17.5L22 23.5L10 17.5Z" fill="#2563eb"/>
            <path d="M37 14.5V26" stroke="#0f2b5b" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="37" cy="27.5" r="2.2" fill="#2563eb"/>
          </svg>
          <span class="brand-divider" aria-hidden="true"></span>
          <div class="brand-text">
            <span class="brand-name">SkillCure</span>
            <span class="brand-sub">Academy</span>
          </div>
        </a>

        <!-- Navigation Links (Desktop horizontal + Mobile slide-in sidebar) -->
        <nav class="nav-links" [class.nav-links--open]="mobileOpen()" aria-label="Main navigation">
          <div class="mobile-drawer-head">
            <span class="drawer-title">SkillCure Academy</span>
            <button type="button" class="drawer-close" (click)="closeAllMenus()" aria-label="Close menu">✕</button>
          </div>

          <div class="nav-item">
            <a
              routerLink="/"
              class="nav-link"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
              (click)="closeAllMenus()"
            >
              HOME
            </a>
            <span class="nav-underline"></span>
          </div>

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
              OUR COURSES <span class="chevron">▾</span>
            </button>
            <span class="nav-underline"></span>

            @if (openDropdown() === 'courses') {
              <div class="dropdown-menu mega-menu">
                <div class="mega-domains">
                  <div class="mega-heading">Domains</div>
                  @for (dom of courseDomains; track dom.key) {
                    <button
                      type="button"
                      class="domain-tab"
                      [class.active]="activeDomain() === dom.key"
                      (mouseenter)="activeDomain.set(dom.key)"
                      (click)="activeDomain.set(dom.key)"
                    >
                      <span>{{ dom.label }}</span>
                      <span class="domain-chev">›</span>
                    </button>
                  }
                  <a routerLink="/courses" class="mega-all-link" (click)="closeAllMenus()">
                    View All 13 Courses <span>›</span>
                  </a>
                </div>

                <div class="mega-panel">
                  <div class="mega-panel-title">{{ activeDomainObj().label }}</div>
                  <div class="mega-cards-grid">
                    <a
                      routerLink="/courses"
                      [queryParams]="activeDomainObj().queryParams"
                      class="mega-card"
                      (click)="closeAllMenus()"
                    >
                      <div class="mega-card-text">
                        <strong>Programme Overview</strong>
                        <span class="mega-sub">Curriculum, batches &amp; every learning mode</span>
                        <small>{{ activeDomainObj().overviewDuration }}</small>
                      </div>
                      <div class="mega-thumb mega-thumb--blue" aria-hidden="true">📘</div>
                    </a>

                    @for (c of activeDomainCourses(); track c.slug) {
                      <a [routerLink]="['/courses', c.slug]" class="mega-card" (click)="closeAllMenus()">
                        <div class="mega-card-text">
                          <strong>{{ c.title }}</strong>
                          <span class="mega-sub">{{ c.deliveryMode }}</span>
                          <small>{{ c.duration }}</small>
                        </div>
                        <div
                          class="mega-thumb"
                          [class.mega-thumb--purple]="c.cardTheme === 'purple'"
                          [class.mega-thumb--green]="c.cardTheme === 'green'"
                          [class.mega-thumb--blue]="!c.cardTheme || c.cardTheme === 'blue'"
                          aria-hidden="true"
                        >
                          {{ c.categorySlug === 'data-ai' ? '📊' : c.categorySlug === 'digital-creative' ? '🚀' : c.categorySlug === 'sap-accounting' ? '💼' : c.categorySlug === 'cloud-engineering' ? '☁️' : '🎯' }}
                        </div>
                      </a>
                    }
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="nav-item">
            <a routerLink="/about" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              ABOUT US
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/contact" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              CONTACT
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/certificate" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              CERTIFICATE
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/" fragment="upcoming-batches" class="nav-link" (click)="closeAllMenus()">
              UPCOMING BATCHES
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/placements" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              PLACEMENTS
            </a>
            <span class="nav-underline"></span>
          </div>

          <button type="button" class="sc-btn sc-btn--primary mobile-cta" (click)="openEnquiry()">
            Get Free Consultancy
          </button>
        </nav>

        <!-- Right CTA + Mobile Toggle -->
        <div class="nav-right">
          <button type="button" class="sc-btn sc-btn--primary nav-cta" (click)="openEnquiry()">
            Get Free Consultancy
          </button>

          <button
            type="button"
            class="mobile-toggle"
            (click)="toggleMobileMenu()"
            aria-label="Toggle navigation menu"
            [attr.aria-expanded]="mobileOpen()"
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <div class="scroll-progress" [style.width.%]="scrollPercent()" aria-hidden="true"></div>
    </header>

    @if (mobileOpen()) {
      <div class="mobile-backdrop" (click)="closeAllMenus()" aria-hidden="true"></div>
    }
  `,
  styles: [`
    .sc-navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      z-index: 900;
      background: rgba(251, 253, 255, 0.65);
      border-bottom: 1px solid rgba(226, 232, 240, 0.35);
      transition: box-shadow 0.28s ease, background 0.28s ease, border-color 0.28s ease;
    }
    .sc-navbar--scrolled {
      background: rgba(255, 255, 255, 0.98);
      border-bottom-color: rgba(226, 232, 240, 0.95);
      box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.14);
    }
    .scroll-progress {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 2.5px;
      background: linear-gradient(90deg, #2563eb 0%, #7c3aed 55%, #06b6d4 100%);
      transition: width 0.08s linear;
      pointer-events: none;
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 78px;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 11px;
      flex-shrink: 0;
    }
    .brand-mark {
      transition: transform 0.25s ease;
    }
    .brand:hover .brand-mark {
      transform: scale(1.05);
    }
    .brand-divider {
      width: 1.5px;
      height: 30px;
      background: #cbd5e1;
      border-radius: 2px;
    }
    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.02;
    }
    .brand-name,
    .brand-sub {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.15rem;
      font-weight: 800;
      color: #0f2b5b;
      letter-spacing: -0.02em;
    }
    .nav-links {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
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
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      color: var(--sc-navy);
      cursor: pointer;
      padding: 8px 3px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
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
      opacity: 0.8;
    }
    .nav-underline {
      height: 2.5px;
      width: 28px;
      border-radius: 2px;
      background: var(--sc-primary);
      opacity: 0;
      transform: scaleX(0.4);
      transition: all 0.2s ease;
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
    .mega-menu {
      left: -120px;
      width: min(860px, calc(100vw - 40px));
      flex-direction: row;
      padding: 0;
      overflow: hidden;
      border-radius: 18px;
    }
    .mega-domains {
      width: 245px;
      flex-shrink: 0;
      padding: 20px 14px;
      border-right: 1px solid var(--sc-border);
      background: #fbfdff;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .mega-heading {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.05rem;
      font-weight: 800;
      color: var(--sc-navy);
      padding: 0 10px 8px;
    }
    .domain-tab {
      width: 100%;
      border: none;
      background: transparent;
      padding: 11px 12px;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--sc-slate-700);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .domain-tab:hover,
    .domain-tab.active {
      background: #eff6ff;
      color: var(--sc-primary);
    }
    .domain-chev {
      font-size: 1.1rem;
      line-height: 1;
    }
    .mega-all-link {
      margin-top: auto;
      padding: 12px 10px 4px;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--sc-primary);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .mega-panel {
      flex: 1;
      padding: 22px 24px;
      background: #fff;
      max-height: 460px;
      overflow-y: auto;
    }
    .mega-panel-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.18rem;
      font-weight: 800;
      color: var(--sc-navy);
      margin-bottom: 16px;
    }
    .mega-cards-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .mega-card {
      border: 1px solid var(--sc-border);
      border-radius: 14px;
      padding: 13px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #fff;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
    }
    .mega-card:hover {
      border-color: #93c5fd;
      box-shadow: 0 10px 24px -10px rgba(37, 99, 235, 0.25);
      transform: translateY(-2px);
    }
    .mega-card-text {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }
    .mega-card-text strong {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--sc-navy);
      line-height: 1.25;
    }
    .mega-sub {
      font-size: 0.77rem;
      font-weight: 500;
      color: var(--sc-primary);
      line-height: 1.3;
    }
    .mega-card-text small {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--sc-slate-500);
      margin-top: 2px;
    }
    .mega-thumb {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      font-size: 1.45rem;
    }
    .mega-thumb--blue {
      background: linear-gradient(135deg, #2563eb 0%, #60a5fa 100%);
    }
    .mega-thumb--purple {
      background: linear-gradient(135deg, #6d28d9 0%, #a78bfa 100%);
    }
    .mega-thumb--green {
      background: linear-gradient(135deg, #059669 0%, #34d399 100%);
    }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .nav-cta {
      padding: 9px 16px;
      font-size: 0.84rem;
      white-space: nowrap;
      min-height: 40px;
    }
    .mobile-cta,
    .mobile-drawer-head,
    .mobile-backdrop {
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
    @media (max-width: 1180px) {
      .nav-links {
        gap: 12px;
      }
      .nav-link,
      .nav-trigger {
        font-size: 0.76rem;
      }
    }
    @media (max-width: 1020px) {
      .mobile-toggle {
        display: flex;
      }
      .nav-cta {
        display: none;
      }
      .mobile-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        z-index: 890;
        background: rgba(15, 23, 42, 0.48);
        backdrop-filter: blur(3px);
      }
      .mobile-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 14px;
        margin-bottom: 8px;
        border-bottom: 1px solid var(--sc-border);
      }
      .drawer-title {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 800;
        font-size: 1.05rem;
        color: #0f2b5b;
      }
      .drawer-close {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: 1px solid var(--sc-border);
        background: #f8fafc;
        color: var(--sc-navy);
        font-size: 1rem;
        cursor: pointer;
      }
      .mobile-cta {
        display: inline-flex;
        margin-top: 12px;
        width: 100%;
      }
      .nav-links {
        display: flex;
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(340px, 86vw);
        height: 100vh;
        height: 100dvh;
        z-index: 980;
        background: #ffffff;
        box-shadow: -16px 0 40px rgba(15, 23, 42, 0.18);
        flex-direction: column;
        align-items: stretch;
        justify-content: flex-start;
        padding: 20px;
        gap: 6px;
        overflow-y: auto;
        transform: translateX(100%);
        visibility: hidden;
        transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.26s;
      }
      .nav-links--open {
        transform: translateX(0);
        visibility: visible;
      }
      .nav-item {
        align-items: stretch;
      }
      .nav-link,
      .nav-trigger {
        font-size: 0.94rem;
        padding: 11px 12px;
        border-radius: 9px;
        justify-content: space-between;
        width: 100%;
      }
      .nav-link:hover,
      .nav-trigger:hover,
      .nav-link.is-active {
        background: var(--sc-primary-soft);
      }
      .nav-underline {
        display: none;
      }
      .dropdown-menu,
      .mega-menu {
        position: static;
        left: 0;
        width: 100%;
        min-width: 100%;
        box-shadow: none;
        border: 1px solid var(--sc-border);
        flex-direction: column;
        margin-top: 6px;
      }
      .dropdown-menu::before {
        display: none;
      }
      .mega-domains {
        width: 100%;
        border-right: none;
        border-bottom: 1px solid var(--sc-border);
        padding: 12px;
      }
      .mega-panel {
        padding: 12px;
        max-height: none;
      }
      .mega-cards-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly api = inject(PublicApiService);
  private readonly modal = inject(EnquiryModalService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private closeTimer?: ReturnType<typeof setTimeout>;

  readonly allCourses = signal<CourseSummary[]>([]);
  readonly activeDomain = signal<'data-ai' | 'digital-creative' | 'sap-accounting' | 'cloud-career'>('data-ai');
  readonly openDropdown = signal<'courses' | null>(null);
  readonly mobileOpen = signal(false);
  readonly isScrolled = signal(false);
  readonly scrollPercent = signal(0);

  readonly courseDomains = [
    {
      key: 'data-ai' as const,
      label: 'Data Analytics & AI',
      overviewDuration: '3 to 6 Months',
      queryParams: { category: 'data-ai' },
      categorySlugs: ['data-ai']
    },
    {
      key: 'digital-creative' as const,
      label: 'Digital Marketing & Design',
      overviewDuration: '3 to 4 Months',
      queryParams: { category: 'digital-creative' },
      categorySlugs: ['digital-creative']
    },
    {
      key: 'sap-accounting' as const,
      label: 'SAP S/4HANA & Tally + GST',
      overviewDuration: '2 to 4 Months',
      queryParams: { category: 'sap-accounting' },
      categorySlugs: ['sap-accounting']
    },
    {
      key: 'cloud-career' as const,
      label: 'AWS Cloud & Career Skills',
      overviewDuration: '6 Weeks to 3.5 Months',
      queryParams: { category: 'cloud-engineering' },
      categorySlugs: ['cloud-engineering', 'career-communication']
    }
  ];

  readonly activeDomainObj = computed(
    () => this.courseDomains.find((d) => d.key === this.activeDomain()) ?? this.courseDomains[0]
  );

  readonly activeDomainCourses = computed(() => {
    const slugs = this.activeDomainObj().categorySlugs;
    return this.allCourses().filter((c) => slugs.includes(c.categorySlug));
  });

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    this.isScrolled.set(y > 18);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.scrollPercent.set(max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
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
    this.api.getCourses().subscribe((list) => {
      this.allCourses.set(list);
    });
  }

  ngOnDestroy(): void {
    this.clearCloseTimer();
  }

  openOnHover(name: 'courses'): void {
    if (window.innerWidth <= 1020) return;
    this.clearCloseTimer();
    this.openDropdown.set(name);
  }

  scheduleClose(): void {
    if (window.innerWidth <= 1020) return;
    this.clearCloseTimer();
    this.closeTimer = setTimeout(() => {
      this.openDropdown.set(null);
    }, 150);
  }

  toggleDropdown(name: 'courses'): void {
    this.clearCloseTimer();
    this.openDropdown.set(this.openDropdown() === name ? null : name);
  }

  toggleMobileMenu(): void {
    this.mobileOpen.set(!this.mobileOpen());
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
