import { Injectable, computed, signal } from '@angular/core';
import { CourseSummary } from '../../shared/models/public.models';

@Injectable({ providedIn: 'root' })
export class CourseCompareService {
  private readonly items = signal<CourseSummary[]>([]);
  readonly drawerOpen = signal(false);

  readonly selectedCourses = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  isSelected(slug: string): boolean {
    return this.items().some((c) => c.slug === slug);
  }

  toggle(course: CourseSummary): void {
    const current = this.items();
    if (current.some((c) => c.slug === course.slug)) {
      const next = current.filter((c) => c.slug !== course.slug);
      this.items.set(next);
      if (next.length === 0) this.drawerOpen.set(false);
      return;
    }
    if (current.length >= 3) {
      this.items.set([...current.slice(1), course]);
    } else {
      this.items.set([...current, course]);
    }
  }

  remove(slug: string): void {
    const next = this.items().filter((c) => c.slug !== slug);
    this.items.set(next);
    if (next.length === 0) this.drawerOpen.set(false);
  }

  clear(): void {
    this.items.set([]);
    this.drawerOpen.set(false);
  }

  openDrawer(): void {
    if (this.items().length > 0) this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }
}
