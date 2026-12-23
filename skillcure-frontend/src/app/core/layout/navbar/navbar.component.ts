import { Component, ElementRef, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PublicApiService } from '../../services/public-api.service';
import { EnquiryModalService } from '../../services/enquiry-modal.service';
import { AuthService } from '../../services/auth.service';
import { CourseSummary } from '../../../shared/models/public.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="sc-navbar" [class.sc-navbar--scrolled]="isScrolled()">
      <div class="sc-container nav-inner">
        <!-- SkillCure Academy Brand Lockup -->
        <a routerLink="/" class="brand" (click)="closeAllMenus()">
          <img
            src="/assets/brand/skillcure-logo.png"
            alt="SkillCure Academy logo"
            class="brand-mark"
            width="40"
            height="40"
          />
          <span class="brand-divider" aria-hidden="true"></span>
          <div class="brand-text">
            <span class="brand-name">SkillCure</span>
            <span class="brand-sub">Academy</span>
          </div>
        </a>

        <!-- Navigation Links (Desktop horizontal + Mobile slide-in sidebar) -->
        <nav class="nav-links" [class.nav-links--open]="mobileOpen()" aria-label="Main navigation">
          <div class="mobile-drawer-head">
            <span class="drawer-brand">
              <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="28" height="28" />
              <span class="drawer-title">SkillCure Academy</span>
            </span>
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
                  <div class="mega-heading">Career Domains</div>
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
                    Explore All 13 Courses <span>→</span>
                  </a>
                </div>

                <div class="mega-panel-wrap">
                  <div class="mega-panel">
                    <div class="mega-panel-head">
                      <div class="mega-panel-title">{{ activeDomainObj().label }}</div>
                      <span class="mega-mode-chip">Noida &amp; Live Online</span>
                    </div>

                    <div class="mega-cards-grid">
                      <a
                        routerLink="/courses"
                        [queryParams]="activeDomainObj().queryParams"
                        class="mega-card mega-card--overview"
                        (click)="closeAllMenus()"
                      >
                        <div class="mega-thumb mega-thumb--navy" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                          </svg>
                        </div>
                        <div class="mega-card-text">
                          <strong>Programme Overview</strong>
                          <span class="mega-meta">{{ activeDomainObj().overviewDuration }} · Full Syllabus &amp; Modes</span>
                        </div>
                        <span class="mega-go" aria-hidden="true">↗</span>
                      </a>

                      @for (c of activeDomainCourses(); track c.slug) {
                        <a [routerLink]="['/courses', c.slug]" class="mega-card" (click)="closeAllMenus()">
                          <div
                            class="mega-thumb"
                            [class.mega-thumb--purple]="c.cardTheme === 'purple'"
                            [class.mega-thumb--green]="c.cardTheme === 'green'"
                            [class.mega-thumb--amber]="c.categorySlug === 'digital-creative'"
                            [class.mega-thumb--blue]="!c.cardTheme || c.cardTheme === 'blue'"
                            aria-hidden="true"
                          >
                            @switch (getCourseIconKind(c)) {
                              @case ('sparkles') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/>
                                  <circle cx="12" cy="12" r="3"/>
                                </svg>
                              }
                              @case ('nodes') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/>
                                  <path d="M8.2 7.2 15.8 7.2M7.3 8.2l3.4 7.5M16.7 8.2l-3.4 7.5"/>
                                </svg>
                              }
                              @case ('trend') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-6"/>
                                </svg>
                              }
                              @case ('finance') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>
                                </svg>
                              }
                              @case ('chip') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4"/>
                                </svg>
                              }
                              @case ('growth') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="m3 11 18-6-6 18-3-7-9-5Z"/>
                                </svg>
                              }
                              @case ('design') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/>
                                </svg>
                              }
                              @case ('cloud') {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.3 9.5a3.5 3.5 0 0 1 .2 9.5Z"/>
                                </svg>
                              }
                              @default {
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                                </svg>
                              }
                            }
                          </div>
                          <div class="mega-card-text">
                            <strong>{{ c.title }}</strong>
                            <span class="mega-meta">{{ c.duration }} · {{ c.deliveryMode }}</span>
                          </div>
                          <span class="mega-go" aria-hidden="true">↗</span>
                        </a>
                      }
                    </div>
                  </div>

                  <div class="mega-footer">
                    <span>Not sure which cohort suits your goal?</span>
                    <button type="button" class="mega-consult-btn" (click)="openEnquiry()">
                      Book Free Demo &amp; Counselling →
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="nav-item">
            <a routerLink="/" fragment="masterclasses" class="nav-link" (click)="closeAllMenus()">
              MASTERCLASSES
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/" fragment="upcoming-batches" class="nav-link" (click)="closeAllMenus()">
              BATCHES
            </a>
            <span class="nav-underline"></span>
          </div>

          <div class="nav-item">
            <a routerLink="/placements" class="nav-link" routerLinkActive="is-active" (click)="closeAllMenus()">
              PLACEMENTS
            </a>
            <span class="nav-underline"></span>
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

          @if (auth.isAuthenticated() && auth.isStudent()) {
            <a routerLink="/student/dashboard" class="sc-btn sc-btn--primary mobile-cta" (click)="closeAllMenus()">
              Student Dashboard
            </a>
          } @else {
            <a routerLink="/login" class="mobile-login-link" (click)="closeAllMenus()">
              Student Login
            </a>
          }

          <button type="button" class="sc-btn sc-btn--accent mobile-cta" (click)="openEnquiry()">
            Book Free Demo
          </button>
        </nav>

        <!-- Right CTA + Mobile Toggle -->
        <div class="nav-right">
          @if (auth.isAuthenticated() && auth.isStudent()) {
            <a routerLink="/student/dashboard" class="portal-btn" (click)="closeAllMenus()">
              My Dashboard
            </a>
          } @else {
            <a routerLink="/login" class="login-btn" (click)="closeAllMenus()">Student Login</a>
          }

          <button type="button" class="sc-btn sc-btn--accent nav-cta" (click)="openEnquiry()">
            Book Free Demo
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
      background: linear-gradient(90deg, #1d4ed8 0%, #f59e0b 100%);
      transition: width 0.08s linear;
      pointer-events: none;
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 74px;
      gap: 14px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 11px;
      flex-shrink: 0;
    }
    .brand-mark {
      width: 40px;
      height: 40px;
      object-fit: contain;
      display: block;
      transition: transform 0.25s ease;
    }
    .drawer-brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }
    .drawer-brand img {
      width: 28px;
      height: 28px;
      object-fit: contain;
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
      gap: 14px;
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
      font-size: 0.78rem;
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
      left: -140px;
      width: min(900px, calc(100vw - 40px));
      flex-direction: row;
      padding: 0;
      overflow: hidden;
      border-radius: 20px;
      box-shadow: 0 28px 60px -16px rgba(7, 23, 56, 0.24);
    }
    .mega-domains {
      width: 255px;
      flex-shrink: 0;
      padding: 20px 14px;
      border-right: 1px solid var(--sc-border);
      background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .mega-heading {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--sc-slate-500);
      padding: 0 12px 6px;
    }
    .domain-tab {
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      padding: 11px 12px;
      border-radius: 11px;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--sc-slate-700);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .domain-tab:hover,
    .domain-tab.active {
      background: #ffffff;
      border-color: #dbeafe;
      color: var(--sc-primary);
      box-shadow: 0 6px 16px -10px rgba(29, 78, 216, 0.35);
    }
    .domain-chev {
      font-size: 1.05rem;
      line-height: 1;
    }
    .mega-all-link {
      margin-top: auto;
      padding: 10px 12px;
      border-radius: 10px;
      background: #eff6ff;
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--sc-primary);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .mega-all-link:hover {
      background: #dbeafe;
    }
    .mega-panel-wrap {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #fff;
      min-width: 0;
    }
    .mega-panel {
      flex: 1;
      padding: 20px 22px;
      max-height: 410px;
      overflow-y: auto;
    }
    .mega-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }
    .mega-panel-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.12rem;
      font-weight: 800;
      color: var(--sc-navy);
    }
    .mega-mode-chip {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      background: #ecfdf5;
      color: #059669;
    }
    .mega-cards-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 11px;
    }
    .mega-card {
      border: 1px solid var(--sc-border);
      border-radius: 14px;
      padding: 12px 13px;
      display: flex;
      align-items: center;
      gap: 12px;
      background: #fff;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
    }
    .mega-card:hover {
      border-color: #93c5fd;
      box-shadow: 0 12px 24px -12px rgba(29, 78, 216, 0.28);
      transform: translateY(-2px);
    }
    .mega-card--overview {
      background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
      border-color: #dbeafe;
    }
    .mega-card-text {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      flex: 1;
    }
    .mega-card-text strong {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--sc-navy);
      line-height: 1.25;
    }
    .mega-meta {
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--sc-slate-500);
      line-height: 1.3;
    }
    .mega-go {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--sc-slate-400);
      transition: transform 0.16s ease, color 0.16s ease;
    }
    .mega-card:hover .mega-go {
      color: var(--sc-primary);
      transform: translate(2px, -2px);
    }
    .mega-thumb {
      width: 42px;
      height: 42px;
      border-radius: 11px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }
    .mega-thumb--navy { background: #e2e8f0; color: #0a2463; }
    .mega-thumb--blue { background: #eff6ff; color: #1d4ed8; }
    .mega-thumb--purple { background: #f3e8ff; color: #6d28d9; }
    .mega-thumb--green { background: #ecfdf5; color: #059669; }
    .mega-thumb--amber { background: #fef3c7; color: #b45309; }
    .mega-footer {
      padding: 12px 22px;
      border-top: 1px solid var(--sc-border);
      background: #fffbeb;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--sc-navy);
    }
    .mega-consult-btn {
      border: none;
      background: #0a2463;
      color: #fff;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 7px 14px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease;
    }
    .mega-consult-btn:hover {
      background: #1d4ed8;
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
    .login-btn,
    .portal-btn {
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.83rem;
      font-weight: 700;
      white-space: nowrap;
      border: 1.5px solid #cbd5e1;
      color: var(--sc-navy);
      background: #fff;
      transition: border-color 0.15s ease, color 0.15s ease;
    }
    .login-btn:hover,
    .portal-btn:hover {
      border-color: var(--sc-primary);
      color: var(--sc-primary);
    }
    .portal-btn {
      background: var(--sc-primary-soft);
      border-color: #93c5fd;
      color: var(--sc-primary);
    }
    .mobile-login-link {
      display: none;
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
      .nav-cta,
      .login-btn,
      .portal-btn {
        display: none;
      }
      .mobile-login-link {
        display: block;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 0.92rem;
        font-weight: 700;
        color: var(--sc-primary);
        background: var(--sc-primary-soft);
        margin-top: 6px;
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
  readonly auth = inject(AuthService);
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

  getCourseIconKind(course: CourseSummary): string {
    const slug = course.slug.toLowerCase();
    if (slug.includes('data-analytics')) return 'sparkles';
    if (slug.includes('data-science')) return 'nodes';
    if (slug.includes('business-analytics')) return 'trend';
    if (slug.includes('financial') || slug.includes('sap') || slug.includes('tally')) return 'finance';
    if (slug.includes('machine-learning')) return 'chip';
    if (slug.includes('marketing')) return 'growth';
    if (slug.includes('design') || slug.includes('ui')) return 'design';
    if (slug.includes('aws') || slug.includes('cloud')) return 'cloud';
    return 'cap';
  }

  private clearCloseTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }
}
