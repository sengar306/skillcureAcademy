import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PublicApiService } from '../../../../core/services/public-api.service';
import { SeoService } from '../../../../core/services/seo.service';
import { EnquiryModalService } from '../../../../core/services/enquiry-modal.service';
import { CourseCardComponent } from '../../../../shared/components/course-card/course-card.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { CourseCategory, CourseSummary } from '../../../../shared/models/public.models';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CourseCardComponent, ScrollRevealDirective],
  template: `
    <section class="sc-subpage-hero sc-grid-bg">
      <div class="sc-container hero-in">
        <span class="sc-eyebrow-line sc-eyebrow-line--left">SKILLCURE COURSE CATALOG</span>
        <h1>
          Explore <span class="sc-gradient-text">Industry-Aligned</span> Training Programs
        </h1>
        <p>
          Search by course name or filter by domain, learning mode, and skill level. Browse syllabi, download brochures, and book free career consultancy—no login required.
        </p>
      </div>
    </section>

    <section class="sc-section sc-grid-bg">
      <div class="sc-container">
        <div class="filter-bar sc-card" appScrollReveal>
          <div class="filter-item filter-search">
            <label for="course-search">Search Courses</label>
            <input
              id="course-search"
              type="search"
              class="sc-input"
              placeholder="e.g., Data Analytics, SAP FICO, Digital Marketing, Tally..."
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
            />
          </div>

          <div class="filter-item">
            <label for="filter-category">Category</label>
            <select
              id="filter-category"
              class="sc-select"
              [ngModel]="selectedCategory()"
              (ngModelChange)="selectedCategory.set($event)"
            >
              <option value="">All Categories</option>
              @for (cat of categories(); track cat.slug) {
                <option [value]="cat.slug">{{ cat.name }}</option>
              }
            </select>
          </div>

          <div class="filter-item">
            <label for="filter-mode">Mode</label>
            <select
              id="filter-mode"
              class="sc-select"
              [ngModel]="selectedMode()"
              (ngModelChange)="selectedMode.set($event)"
            >
              <option value="">All Modes</option>
              <option value="Online">Online &amp; Live</option>
              <option value="Offline">Offline (Noida)</option>
            </select>
          </div>

          <div class="filter-item">
            <label for="filter-level">Level</label>
            <select
              id="filter-level"
              class="sc-select"
              [ngModel]="selectedLevel()"
              (ngModelChange)="selectedLevel.set($event)"
            >
              <option value="">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Job-Ready">Job-Ready</option>
            </select>
          </div>
        </div>

        <div class="results-bar">
          <span>Showing <strong>{{ filteredCourses().length }}</strong> of {{ courses().length }} programs</span>
          @if (searchTerm() || selectedCategory() || selectedMode() || selectedLevel()) {
            <button type="button" class="clear-link" (click)="clearFilters()">Reset Filters ✕</button>
          }
        </div>

        @if (filteredCourses().length === 0) {
          <div class="empty-state sc-card">
            <h3>No courses matched your filters</h3>
            <p>Try clearing a filter or speak directly with our Noida career counsellor.</p>
            <div class="empty-actions">
              <button type="button" class="sc-btn sc-btn--primary" (click)="clearFilters()">Show All Courses</button>
              <button type="button" class="sc-btn sc-btn--outline" (click)="modal.open()">Get Free Consultancy</button>
            </div>
          </div>
        } @else {
          <div class="courses-frame sc-card" appScrollReveal [revealDelay]="80">
            <div class="catalog-grid">
              @for (course of filteredCourses(); track course.slug) {
                <app-course-card [course]="course" [showDescription]="true" />
              }
            </div>
          </div>
        }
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
    .filter-bar {
      padding: 20px;
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: 14px;
      margin-bottom: 18px;
      box-shadow: var(--sc-shadow-md);
    }
    .filter-item label {
      display: block;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--sc-slate-600);
      margin-bottom: 6px;
    }
    .results-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      font-size: 0.92rem;
      color: var(--sc-slate-600);
    }
    .clear-link {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 999px;
      padding: 5px 12px;
      color: var(--sc-primary);
      font-weight: 700;
      font-size: 0.82rem;
      cursor: pointer;
    }
    .courses-frame {
      padding: 24px;
      border-radius: 22px;
      box-shadow: var(--sc-shadow-md);
    }
    .catalog-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .empty-state {
      padding: 46px 24px;
      text-align: center;
    }
    .empty-actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 16px;
      flex-wrap: wrap;
    }
    @media (max-width: 1024px) {
      .filter-bar {
        grid-template-columns: 1fr 1fr;
      }
      .catalog-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 640px) {
      .filter-bar,
      .catalog-grid {
        grid-template-columns: 1fr;
      }
      .courses-frame {
        padding: 16px;
      }
    }
  `]
})
export class CourseListComponent implements OnInit {
  readonly api = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  readonly modal = inject(EnquiryModalService);

  readonly categories = signal<CourseCategory[]>([]);
  readonly courses = signal<CourseSummary[]>([]);
  readonly searchTerm = signal('');
  readonly selectedCategory = signal('');
  readonly selectedMode = signal('');
  readonly selectedLevel = signal('');

  readonly filteredCourses = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const mode = this.selectedMode().toLowerCase();
    const level = this.selectedLevel().toLowerCase();

    return this.courses().filter((c) => {
      if (cat && c.categorySlug !== cat) return false;
      if (mode && !c.deliveryMode.toLowerCase().includes(mode)) return false;
      if (level && !c.level.toLowerCase().includes(level)) return false;
      if (search && !c.title.toLowerCase().includes(search) && !c.shortDescription.toLowerCase().includes(search)) {
        return false;
      }
      return true;
    });
  });

  ngOnInit(): void {
    this.api.getCategories().subscribe((d) => this.categories.set(d));
    this.api.getCourses().subscribe((d) => {
      this.courses.set(d);
      this.seo.updatePageMeta(
        'All Courses',
        'Browse SkillCure Academy cohort courses across Data Analytics, Data Science, AI & Digital Marketing, SAP S/4HANA FICO & MM, Tally + GST, and Full Stack Engineering in Noida & Online.',
        {
          canonicalPath: '/courses',
          keywords: 'SkillCure Courses, Data Analytics Course Noida, Data Science Cohort Delhi NCR, SAP S/4HANA FICO Training, AI Digital Marketing Course, AWS Cloud Course',
          structuredData: [
            this.seo.buildOrganizationSchema(),
            this.seo.buildBreadcrumbSchema('/courses', 'Courses'),
            this.seo.buildCourseListSchema(d),
          ],
        }
      );
    });

    this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category');
      const mode = params.get('mode');
      const q = params.get('q');
      if (cat !== null) this.selectedCategory.set(cat);
      if (mode !== null) this.selectedMode.set(mode);
      if (q !== null) this.searchTerm.set(q);
    });
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.selectedMode.set('');
    this.selectedLevel.set('');
  }
}
