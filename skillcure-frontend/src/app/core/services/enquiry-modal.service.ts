import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EnquiryModalService {
  readonly isOpen = signal(false);
  readonly preselectedCourseSlug = signal<string>('');
  readonly modalTitle = signal<string>('Request Free Career Counselling');

  open(courseSlug = '', title = 'Request Free Career Counselling'): void {
    this.preselectedCourseSlug.set(courseSlug);
    this.modalTitle.set(title);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }
}

