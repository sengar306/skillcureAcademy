import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

export interface SeoPageOptions {
  canonicalPath?: string;
  keywords?: string;
  ogType?: string;
  ogImage?: string;
  robots?: string;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const SITE_URL = 'https://skillcureacademy.com';
const DEFAULT_IMAGE = `${SITE_URL}/assets/mentors/richa-singh.jpg`;
const SCRIPT_ID = 'skillcure-json-ld';

/**
 * Manages page metadata, Open Graph/Twitter tags, canonical URLs, local Geo tags, and JSON-LD Schema.org blocks for SEO & GEO.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  updatePageMeta(pageTitle: string, description: string, options?: SeoPageOptions): void {
    const fullTitle = pageTitle.includes('SkillCure Academy') ? pageTitle : `${pageTitle} | SkillCure Academy`;
    const path = options?.canonicalPath ?? (this.router.url.split('?')[0].split('#')[0] || '/');
    const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path}`;
    const ogType = options?.ogType ?? 'website';
    const ogImage = options?.ogImage ?? DEFAULT_IMAGE;
    const robots = options?.robots ?? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: robots });
    if (options?.keywords) {
      this.meta.updateTag({ name: 'keywords', content: options.keywords });
    }

    // Geo-targeted metadata for Noida, Delhi NCR & Pan-India search
    this.meta.updateTag({ name: 'geo.region', content: 'IN-UP' });
    this.meta.updateTag({ name: 'geo.placename', content: 'Noida, Uttar Pradesh' });
    this.meta.updateTag({ name: 'geo.position', content: '28.5855;77.3114' });
    this.meta.updateTag({ name: 'ICBM', content: '28.5855, 77.3114' });

    // Open Graph & Twitter
    this.meta.updateTag({ property: 'og:site_name', content: 'SkillCure Academy' });
    this.meta.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: ogImage });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: ogImage });

    this.setCanonicalLink(canonicalUrl);

    if (options?.structuredData) {
      this.setStructuredData(options.structuredData);
    } else {
      this.setStructuredData([this.buildOrganizationSchema(), this.buildBreadcrumbSchema(path, pageTitle)]);
    }
  }

  buildOrganizationSchema(): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': ['EducationalOrganization', 'LocalBusiness'],
      '@id': `${SITE_URL}/#organization`,
      name: 'SkillCure Academy',
      alternateName: 'SkillCure Academy Pvt Ltd',
      url: SITE_URL,
      logo: `${SITE_URL}/assets/brand/skillcure-logo.png`,
      image: DEFAULT_IMAGE,
      description:
        'SkillCure Academy is a Govt. of India registered IT, Data Analytics, Data Science, AI Digital Marketing, SAP S/4HANA, Tally + GST, and AWS Cloud coaching institute in Sector 2, Noida & Live Online across India.',
      telephone: '+91-8595385355',
      email: 'Skillcureacademy@gmail.com',
      priceRange: '₹₹',
      hasMap: 'https://maps.google.com/?q=A-78+Sector+2+Noida+Sector+15+Metro+Station+Uttar+Pradesh+201301',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2',
        addressLocality: 'Noida',
        addressRegion: 'UP',
        postalCode: '201301',
        addressCountry: 'IN'
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 28.5855,
        longitude: 77.3114
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:30',
        closes: '19:00'
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-8595385355',
        contactType: 'admissions',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi']
      },
      areaServed: [
        { '@type': 'City', name: 'Noida' },
        { '@type': 'City', name: 'Greater Noida' },
        { '@type': 'City', name: 'Delhi' },
        { '@type': 'City', name: 'Gurugram' },
        { '@type': 'City', name: 'Ghaziabad' },
        { '@type': 'Country', name: 'India' }
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.8',
        reviewCount: '164',
        bestRating: '5'
      }
    };
  }

  buildWebsiteSchema(): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'SkillCure Academy',
      url: `${SITE_URL}/`,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/courses?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    };
  }

  buildFaqSchema(faqs: Array<{ question: string; answer: string }>): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    };
  }

  buildCourseListSchema(courses: Array<{ title: string; slug: string; shortDescription: string }>): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'SkillCure Academy Career Courses',
      itemListElement: courses.map((course, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/courses/${course.slug}`,
        name: course.title,
        description: course.shortDescription
      }))
    };
  }

  buildCourseSchema(course: {
    title: string;
    slug: string;
    shortDescription: string;
    duration: string;
    deliveryMode: string;
    categoryName: string;
    level?: string;
    techStack?: string[];
  }): Record<string, unknown> {
    return {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.shortDescription,
      url: `${SITE_URL}/courses/${course.slug}`,
      inLanguage: ['en', 'hi'],
      educationalLevel: course.level || 'Beginner to Job-Ready',
      teaches: course.techStack?.length ? course.techStack : [course.categoryName],
      provider: {
        '@type': 'EducationalOrganization',
        name: 'SkillCure Academy',
        sameAs: SITE_URL
      },
      educationalCredentialAwarded: `${course.title} Industry Certificate`,
      coursePrerequisites: 'Graduates, college students, or working professionals',
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: ['onsite', 'online'],
        location: {
          '@type': 'Place',
          name: 'SkillCure Academy Noida Campus',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'A-78, Sector 2, Below Sector 15 Metro Station',
            addressLocality: 'Noida',
            addressRegion: 'UP',
            postalCode: '201301',
            addressCountry: 'IN'
          }
        }
      }
    };
  }

  buildBreadcrumbSchema(path: string, currentLabel: string): Record<string, unknown> {
    const clean = path.replace(/^\/+|\/+$/g, '');
    const items: Array<Record<string, unknown>> = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }
    ];
    if (clean) {
      const segments = clean.split('/');
      if (segments.length === 2 && segments[0] === 'courses') {
        items.push({
          '@type': 'ListItem',
          position: 2,
          name: 'Courses',
          item: `${SITE_URL}/courses`
        });
        items.push({
          '@type': 'ListItem',
          position: 3,
          name: currentLabel,
          item: `${SITE_URL}/${clean}`
        });
      } else {
        items.push({
          '@type': 'ListItem',
          position: 2,
          name: currentLabel,
          item: `${SITE_URL}/${clean}`
        });
      }
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items
    };
  }

  private setCanonicalLink(url: string): void {
    let link = this.document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setStructuredData(data: Record<string, unknown> | Array<Record<string, unknown>>): void {
    let script = this.document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = SCRIPT_ID;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
