import { Component, inject } from '@angular/core';
import { ChildrenOutletContexts, Router, RouterOutlet } from '@angular/router';
import { animate, query, style, transition, trigger } from '@angular/animations';
import { NavbarComponent } from './core/layout/navbar/navbar.component';
import { FooterComponent } from './core/layout/footer/footer.component';
import { EnquiryModalComponent } from './shared/components/enquiry-modal/enquiry-modal.component';
import { CourseCompareDockComponent } from './shared/components/course-compare-dock/course-compare-dock.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, EnquiryModalComponent, CourseCompareDockComponent],
  animations: [
    trigger('routeFadeSlide', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          animate('280ms cubic-bezier(0.22, 1, 0.36, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true })
      ])
    ])
  ],
  template: `
    @if (!isPortalRoute()) {
      <app-navbar />
    }
    <main [class.portal-main]="isPortalRoute()" [@routeFadeSlide]="getRouteAnimationData()">
      <router-outlet />
    </main>
    @if (!isPortalRoute()) {
      <app-footer />
      <app-enquiry-modal />
      <app-course-compare-dock />

      <a
        class="wa-float"
        href="https://wa.me/918595385355?text=Hi%20SkillCure%20Academy%2C%20I%20would%20like%20course%20details%20and%20counselling."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with SkillCure Academy on WhatsApp"
        title="Chat on WhatsApp (+91 85953 85355)"
      >
        <span class="wa-ring" aria-hidden="true"></span>
        <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true">
          <path d="M16.004 3C8.82 3 3 8.82 3 16c0 2.29.6 4.52 1.74 6.49L3 29l6.71-1.76A12.95 12.95 0 0 0 16.004 29C23.18 29 29 23.18 29 16S23.18 3 16.004 3zm0 23.62c-2.06 0-4.08-.55-5.84-1.59l-.42-.25-3.98 1.04 1.06-3.88-.27-.44A10.56 10.56 0 0 1 5.38 16c0-5.86 4.77-10.62 10.62-10.62 5.86 0 10.62 4.76 10.62 10.62 0 5.86-4.76 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.71.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.43 5.45 4.81.76.33 1.35.53 1.81.67.76.24 1.45.21 2 .13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"/>
        </svg>
      </a>
    }
  `,
  styles: [`
    main {
      padding-top: 78px;
      min-height: 70vh;
    }
    main.portal-main {
      padding-top: 0;
      min-height: 100vh;
    }
    .wa-float {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 950;
      width: 56px;
      height: 56px;
      border-radius: 999px;
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      color: #fff;
      display: grid;
      place-items: center;
      box-shadow: 0 12px 28px -6px rgba(22, 163, 74, 0.55);
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .wa-ring {
      position: absolute;
      inset: -4px;
      border-radius: 999px;
      border: 2px solid rgba(34, 197, 94, 0.65);
      animation: waPulse 2.2s ease-out infinite;
      pointer-events: none;
    }
    @keyframes waPulse {
      0% { transform: scale(1); opacity: 0.75; }
      100% { transform: scale(1.42); opacity: 0; }
    }
    .wa-float:hover {
      transform: translateY(-4px) scale(1.06);
      box-shadow: 0 16px 34px -6px rgba(22, 163, 74, 0.65);
    }
    @media (max-width: 640px) {
      .wa-float {
        right: 16px;
        bottom: 16px;
        width: 50px;
        height: 50px;
      }
    }
  `]
})
export class AppComponent {
  private readonly contexts = inject(ChildrenOutletContexts);
  private readonly router = inject(Router);

  getRouteAnimationData(): string {
    return this.contexts.getContext('primary')?.route?.snapshot?.routeConfig?.path ?? 'root';
  }

  isPortalRoute(): boolean {
    const url = this.router.url.split('?')[0];
    return (
      url.startsWith('/student/dashboard') ||
      url.startsWith('/student/onboarding') ||
      url.startsWith('/admin/dashboard') ||
      url.startsWith('/admin/crm')
    );
  }
}
