import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  ContactRequest,
  ContactResponse,
  CourseCategory,
  CourseDetail,
  CourseSummary,
  EnquiryRequest,
  EnquiryResponse,
  FaqItem,
  PlacementHighlights,
  PublicBatch
} from '../../shared/models/public.models';
import {
  FALLBACK_BATCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_COURSES,
  FALLBACK_FAQS,
  FALLBACK_PLACEMENTS,
  buildFallbackCourseDetail
} from '../data/fallback-public-data';

@Injectable({ providedIn: 'root' })
export class PublicApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/public`;

  getCategories(): Observable<CourseCategory[]> {
    return this.http.get<ApiResponse<CourseCategory[]>>(`${this.baseUrl}/categories`).pipe(
      map((res) => res.data),
      catchError(() => of(FALLBACK_CATEGORIES))
    );
  }

  getCourses(filters?: {
    category?: string;
    mode?: string;
    level?: string;
    search?: string;
    popularOnly?: boolean;
  }): Observable<CourseSummary[]> {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.mode) params = params.set('mode', filters.mode);
    if (filters?.level) params = params.set('level', filters.level);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.popularOnly) params = params.set('popularOnly', 'true');

    return this.http.get<ApiResponse<CourseSummary[]>>(`${this.baseUrl}/courses`, { params }).pipe(
      map((res) => res.data),
      catchError(() => of(this.filterFallbackCourses(filters)))
    );
  }

  getCourseBySlug(slug: string): Observable<CourseDetail | null> {
    return this.http.get<ApiResponse<CourseDetail>>(`${this.baseUrl}/courses/${slug}`).pipe(
      map((res) => res.data),
      catchError(() => of(buildFallbackCourseDetail(slug)))
    );
  }

  getUpcomingBatches(): Observable<PublicBatch[]> {
    return this.http.get<ApiResponse<PublicBatch[]>>(`${this.baseUrl}/batches/upcoming`).pipe(
      map((res) => res.data),
      catchError(() => of(FALLBACK_BATCHES))
    );
  }

  getFaqs(): Observable<FaqItem[]> {
    return this.http.get<ApiResponse<FaqItem[]>>(`${this.baseUrl}/faqs`).pipe(
      map((res) => res.data),
      catchError(() => of(FALLBACK_FAQS))
    );
  }

  getPlacements(): Observable<PlacementHighlights> {
    return this.http.get<ApiResponse<PlacementHighlights>>(`${this.baseUrl}/placements`).pipe(
      map((res) => res.data),
      catchError(() => of(FALLBACK_PLACEMENTS))
    );
  }

  submitEnquiry(payload: EnquiryRequest): Observable<EnquiryResponse> {
    return this.http.post<ApiResponse<EnquiryResponse>>(`${this.baseUrl}/enquiries`, payload).pipe(
      map((res) => res.data)
    );
  }

  submitContact(payload: ContactRequest): Observable<ContactResponse> {
    return this.http.post<ApiResponse<ContactResponse>>(`${this.baseUrl}/contact`, payload).pipe(
      map((res) => res.data)
    );
  }

  downloadBrochure(course: { title: string; slug: string; duration: string; deliveryMode: string; publishedFee: number; shortDescription: string }): void {
    const feeText = course.publishedFee > 0 ? `INR ${course.publishedFee.toLocaleString('en-IN')}` : 'Call / Enquire for Fee & EMI Options';
    const content = [
      `SKILLCURE ACADEMY — PROGRAM CURRICULUM BROCHURE`,
      `=================================================`,
      `Course: ${course.title}`,
      `Duration: ${course.duration}`,
      `Delivery Mode: ${course.deliveryMode}`,
      `Tuition / Fee: ${feeText}`,
      ``,
      `Program Highlights:`,
      course.shortDescription,
      ``,
      `Campus Address: A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, UP 201301`,
      `Phone / WhatsApp: +91 85953 85355`,
      `Email: Skillcureacademy@gmail.com`,
      `Website: https://skillcureacademy.com/`
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SkillCure-${course.slug}-curriculum.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private filterFallbackCourses(filters?: {
    category?: string;
    mode?: string;
    level?: string;
    search?: string;
    popularOnly?: boolean;
  }): CourseSummary[] {
    return FALLBACK_COURSES.filter((course) => {
      if (filters?.popularOnly && !course.popular) return false;
      if (filters?.category && course.categorySlug !== filters.category) return false;
      if (filters?.mode && !course.deliveryMode.toLowerCase().includes(filters.mode.toLowerCase())) return false;
      if (filters?.level && !course.level.toLowerCase().includes(filters.level.toLowerCase())) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        if (!course.title.toLowerCase().includes(q) && !course.shortDescription.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }
}
