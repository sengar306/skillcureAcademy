import { Component, computed, input, signal } from '@angular/core';

const COMPANY_URLS: Record<string, string> = {
  tcs: 'https://www.tcs.com',
  infosys: 'https://www.infosys.com',
  deloitte: 'https://www2.deloitte.com',
  hcl: 'https://www.hcltech.com',
  accenture: 'https://www.accenture.com',
  genpact: 'https://www.genpact.com',
  capgemini: 'https://www.capgemini.com',
  paytm: 'https://paytm.com',
  zomato: 'https://www.zomato.com',
  techm: 'https://www.techmahindra.com'
};

@Component({
  selector: 'app-partner-logo',
  standalone: true,
  template: `
    @if (!imageFailed() && googleIconUrl()) {
      <span class="google-logo-wrap">
        <img
          [src]="googleIconUrl()"
          [alt]="(name() || logoText() || 'Partner company') + ' logo'"
          width="28"
          height="28"
          loading="lazy"
          referrerpolicy="no-referrer"
          (error)="imageFailed.set(true)"
        />
      </span>
    } @else {
      <span class="fallback-badge" aria-hidden="true">{{ initials() }}</span>
    }
  `,
  styles: [`
    .google-logo-wrap {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      padding: 6px;
      box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.16);
    }
    .google-logo-wrap img {
      width: 28px;
      height: 28px;
      object-fit: contain;
      display: block;
    }
    .fallback-badge {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: linear-gradient(135deg, #0a2463 0%, #1d4ed8 100%);
      color: #ffffff;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 0.86rem;
      font-weight: 800;
      letter-spacing: 0.03em;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
  `]
})
export class PartnerLogoComponent {
  readonly name = input<string>('');
  readonly logoText = input<string>('');
  readonly imageFailed = signal(false);

  private readonly companyUrl = computed(() => {
    const raw = (this.name() || this.logoText()).toLowerCase();
    if (raw.includes('tcs')) return COMPANY_URLS['tcs'];
    if (raw.includes('infosys')) return COMPANY_URLS['infosys'];
    if (raw.includes('deloitte')) return COMPANY_URLS['deloitte'];
    if (raw.includes('hcl')) return COMPANY_URLS['hcl'];
    if (raw.includes('accenture')) return COMPANY_URLS['accenture'];
    if (raw.includes('genpact')) return COMPANY_URLS['genpact'];
    if (raw.includes('capgemini')) return COMPANY_URLS['capgemini'];
    if (raw.includes('paytm')) return COMPANY_URLS['paytm'];
    if (raw.includes('zomato')) return COMPANY_URLS['zomato'];
    if (raw.includes('mahindra')) return COMPANY_URLS['techm'];

    const slug = raw.replace(/[^a-z0-9]/g, '');
    return slug ? `https://www.${slug}.com` : '';
  });

  readonly googleIconUrl = computed(() => {
    const target = this.companyUrl();
    if (!target) return '';
    return `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(target)}&size=128`;
  });

  readonly initials = computed(() => {
    const label = (this.logoText() || this.name() || 'SC').trim();
    return label.slice(0, 2).toUpperCase();
  });
}
