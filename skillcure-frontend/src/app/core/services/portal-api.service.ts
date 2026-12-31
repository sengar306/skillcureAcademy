import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { DEMO_STUDENT_DASHBOARD } from '../data/fallback-student-data';
import { ApiResponse, CourseCategory, PlacedStudent } from '../../shared/models/public.models';
import {
  AdminBatchItem,
  AdminCourseItem,
  AdminDashboardSummary,
  AdminJobApplicationItem,
  AdminJobItem,
  AdminStudentItem,
  EnrollmentItem,
  LeadItem,
  ResumeUploadResponse,
  StaffUser,
  StudentDashboardData,
  StudentJobItem,
  StudentOnboardingPayload,
  StudentProfile,
  UserRole
} from '../../shared/models/auth.models';

export interface MentorNoteItem {
  id: number;
  moduleName: string;
  courseTitle: string | null;
  title: string;
  mentorName: string;
  summary: string | null;
  resourceUrl: string | null;
  durationLabel: string | null;
  createdAt: string;
}

export interface MentorAptitudeQuestionItem {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MentorAptitudePaperItem {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  durationMinutes: number;
  companyTag: string;
  questions: MentorAptitudeQuestionItem[];
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PortalApiService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly studentUrl = `${environment.apiBaseUrl}/student`;
  private readonly adminUrl = `${environment.apiBaseUrl}/admin`;

  // Student APIs
  getStudentProfile(): Observable<StudentProfile> {
    if (this.auth.isDemoStudent()) {
      return of(structuredClone(DEMO_STUDENT_DASHBOARD.profile));
    }
    return this.http.get<ApiResponse<StudentProfile>>(`${this.studentUrl}/profile`).pipe(map((r) => r.data));
  }

  saveStudentOnboarding(payload: StudentOnboardingPayload): Observable<StudentProfile> {
    if (this.auth.isDemoStudent()) {
      return of({ ...DEMO_STUDENT_DASHBOARD.profile, ...payload, onboardingCompleted: true });
    }
    return this.http
      .put<ApiResponse<StudentProfile>>(`${this.studentUrl}/onboarding`, payload)
      .pipe(map((r) => r.data));
  }

  uploadResume(file: File): Observable<ResumeUploadResponse> {
    if (this.auth.isDemoStudent()) {
      return of({ resumeUrl: '#demo-uploaded', resumeFileName: file.name });
    }
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<ApiResponse<ResumeUploadResponse>>(`${this.studentUrl}/resume`, formData)
      .pipe(map((r) => r.data));
  }

  getStudentDashboard(): Observable<StudentDashboardData> {
    if (this.auth.isDemoStudent()) {
      return of(structuredClone(DEMO_STUDENT_DASHBOARD));
    }
    return this.http
      .get<ApiResponse<StudentDashboardData>>(`${this.studentUrl}/dashboard`)
      .pipe(
        map((r) => r.data),
        catchError((err) => {
          if (err?.status === 0) {
            return of(structuredClone(DEMO_STUDENT_DASHBOARD));
          }
          return throwError(() => err);
        })
      );
  }

  enrollInCourse(courseId: number): Observable<EnrollmentItem> {
    if (this.auth.isDemoStudent()) {
      const course = DEMO_STUDENT_DASHBOARD.recommendedCourses.find((c) => c.id === courseId);
      return of({
        id: Date.now(),
        courseId,
        courseTitle: course?.title ?? 'SkillCure Cohort',
        courseSlug: course?.slug ?? 'data-analytics',
        categoryName: course?.categoryName ?? 'Data & AI',
        deliveryMode: course?.deliveryMode ?? 'Online & Offline',
        duration: course?.duration ?? '4 Months',
        batchId: null,
        batchCode: 'COHORT-2027',
        batchName: 'Upcoming Live Cohort',
        scheduleText: 'Mon–Fri Live Sessions',
        trainerName: 'SkillCure Mentor Faculty',
        enrollmentStatus: 'ACTIVE',
        progressPercent: 5,
        attendancePercent: 100,
        enrolledAt: new Date().toISOString().slice(0, 10)
      });
    }
    return this.http
      .post<ApiResponse<EnrollmentItem>>(`${this.studentUrl}/enrollments/${courseId}`, {})
      .pipe(map((r) => r.data));
  }

  applyToJob(jobId: number): Observable<StudentJobItem> {
    if (this.auth.isDemoStudent()) {
      const job = DEMO_STUDENT_DASHBOARD.placementDrives.find((j) => j.jobId === jobId);
      return of({
        ...(job ?? {
          jobId,
          companyName: 'Partner Employer',
          companyIndustry: 'Analytics',
          roleTitle: 'Analyst Role',
          location: 'Noida',
          ctcRange: 'Competitive',
          eligibility: null,
          driveDate: null
        }),
        applied: true,
        applicationStatus: 'APPLIED',
        appliedAt: new Date().toISOString().slice(0, 10)
      });
    }
    return this.http
      .post<ApiResponse<StudentJobItem>>(`${this.studentUrl}/jobs/${jobId}/apply`, {})
      .pipe(map((r) => r.data));
  }

  saveCourseInterest(payload: {
    courseId?: number | null;
    courseSlug?: string;
    courseTitle: string;
    preferredMode?: string;
    note?: string;
  }): Observable<{ profile: StudentProfile; leadId: number | null; message: string }> {
    if (this.auth.isDemoStudent()) {
      return of({
        profile: {
          ...DEMO_STUDENT_DASHBOARD.profile,
          interestedCourseId: payload.courseId ?? DEMO_STUDENT_DASHBOARD.profile.interestedCourseId,
          interestedCourseTitle: payload.courseTitle,
          careerTrack: payload.courseTitle
        },
        leadId: Date.now(),
        message: `Saved your interest in "${payload.courseTitle}"! Our Noida counsellor will reach out with batch timings & 0% EMI details.`
      });
    }
    return this.http
      .post<ApiResponse<{ profile: StudentProfile; leadId: number | null; message: string }>>(
        `${this.studentUrl}/interests`,
        payload
      )
      .pipe(
        map((r) => r.data),
        catchError((err) => {
          if (err?.status === 0) {
            return of({
              profile: {
                ...DEMO_STUDENT_DASHBOARD.profile,
                interestedCourseId: payload.courseId ?? null,
                interestedCourseTitle: payload.courseTitle,
                careerTrack: payload.courseTitle
              },
              leadId: null,
              message: `Saved locally for "${payload.courseTitle}" (backend offline).`
            });
          }
          return throwError(() => err);
        })
      );
  }

  // Admin APIs
  getAdminDashboard(): Observable<AdminDashboardSummary> {
    return this.http
      .get<ApiResponse<AdminDashboardSummary>>(`${this.adminUrl}/dashboard`)
      .pipe(map((r) => r.data));
  }

  getStaff(): Observable<StaffUser[]> {
    return this.http.get<ApiResponse<StaffUser[]>>(`${this.adminUrl}/staff`).pipe(map((r) => r.data));
  }

  createStaff(payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: UserRole;
    availableForAssignment?: boolean;
    managerId?: number | null;
  }): Observable<StaffUser> {
    return this.http.post<ApiResponse<StaffUser>>(`${this.adminUrl}/staff`, payload).pipe(map((r) => r.data));
  }

  updateStaff(
    id: number,
    payload: {
      role?: UserRole;
      active?: boolean;
      fullName?: string;
      availableForAssignment?: boolean;
      managerId?: number | null;
    }
  ): Observable<StaffUser> {
    return this.http
      .patch<ApiResponse<StaffUser>>(`${this.adminUrl}/staff/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  getLeads(status?: string): Observable<LeadItem[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<LeadItem[]>>(`${this.adminUrl}/leads`, { params }).pipe(map((r) => r.data));
  }

  updateLead(id: number, payload: { status?: string; remarks?: string; assignedToUserId?: number }): Observable<LeadItem> {
    return this.http.patch<ApiResponse<LeadItem>>(`${this.adminUrl}/leads/${id}`, payload).pipe(map((r) => r.data));
  }

  getStudents(): Observable<AdminStudentItem[]> {
    return this.http.get<ApiResponse<AdminStudentItem[]>>(`${this.adminUrl}/students`).pipe(map((r) => r.data));
  }

  upsertEnrollment(
    studentId: number,
    payload: {
      courseId: number;
      batchId?: number | null;
      enrollmentStatus?: string;
      progressPercent?: number;
      attendancePercent?: number;
    }
  ): Observable<EnrollmentItem> {
    return this.http
      .post<ApiResponse<EnrollmentItem>>(`${this.adminUrl}/students/${studentId}/enrollments`, payload)
      .pipe(map((r) => r.data));
  }

  getCourses(): Observable<AdminCourseItem[]> {
    return this.http.get<ApiResponse<AdminCourseItem[]>>(`${this.adminUrl}/courses`).pipe(map((r) => r.data));
  }

  getAdminCategories(): Observable<CourseCategory[]> {
    return this.http.get<ApiResponse<CourseCategory[]>>(`${this.adminUrl}/categories`).pipe(map((r) => r.data));
  }

  createCourse(payload: {
    categoryId: number;
    title: string;
    slug: string;
    shortDescription: string;
    overview: string;
    duration: string;
    deliveryMode: string;
    level: string;
    publishedFee: number;
    popular: boolean;
    published: boolean;
  }): Observable<AdminCourseItem> {
    return this.http.post<ApiResponse<AdminCourseItem>>(`${this.adminUrl}/courses`, payload).pipe(map((r) => r.data));
  }

  updateCourse(
    id: number,
    payload: Partial<AdminCourseItem> & { categoryId?: number; overview?: string }
  ): Observable<AdminCourseItem> {
    return this.http
      .patch<ApiResponse<AdminCourseItem>>(`${this.adminUrl}/courses/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  deleteCourse(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.adminUrl}/courses/${id}`).pipe(map(() => void 0));
  }

  // Mentor Notes & Aptitude CRUD
  getMentorNotes(): Observable<MentorNoteItem[]> {
    return this.http.get<ApiResponse<MentorNoteItem[]>>(`${this.adminUrl}/mentor-notes`).pipe(map((r) => r.data));
  }

  createMentorNote(payload: {
    moduleName: string;
    courseTitle?: string;
    title: string;
    mentorName?: string;
    summary?: string;
    resourceUrl?: string;
    durationLabel?: string;
  }): Observable<MentorNoteItem> {
    return this.http.post<ApiResponse<MentorNoteItem>>(`${this.adminUrl}/mentor-notes`, payload).pipe(map((r) => r.data));
  }

  deleteMentorNote(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.adminUrl}/mentor-notes/${id}`).pipe(map(() => void 0));
  }

  getMentorAptitudePapers(): Observable<MentorAptitudePaperItem[]> {
    return this.http
      .get<ApiResponse<MentorAptitudePaperItem[]>>(`${this.adminUrl}/aptitude-papers`)
      .pipe(map((r) => r.data));
  }

  createMentorAptitudePaper(payload: {
    title: string;
    category: string;
    difficulty: string;
    durationMinutes: number;
    companyTag: string;
    questions?: Array<{
      question: string;
      optionA: string;
      optionB: string;
      optionC: string;
      optionD: string;
      correctIndex: number;
      explanation?: string;
    }>;
  }): Observable<MentorAptitudePaperItem> {
    return this.http
      .post<ApiResponse<MentorAptitudePaperItem>>(`${this.adminUrl}/aptitude-papers`, payload)
      .pipe(map((r) => r.data));
  }

  addAptitudeQuestion(
    paperId: number,
    payload: {
      question: string;
      optionA: string;
      optionB: string;
      optionC: string;
      optionD: string;
      correctIndex: number;
      explanation?: string;
    }
  ): Observable<MentorAptitudePaperItem> {
    return this.http
      .post<ApiResponse<MentorAptitudePaperItem>>(`${this.adminUrl}/aptitude-papers/${paperId}/questions`, payload)
      .pipe(map((r) => r.data));
  }

  deleteMentorAptitudePaper(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.adminUrl}/aptitude-papers/${id}`).pipe(map(() => void 0));
  }

  // Student-accessible Mentor Content Reads (safe fallback when backend offline)
  getPublicMentorNotes(): Observable<MentorNoteItem[]> {
    return this.http.get<ApiResponse<MentorNoteItem[]>>(`${environment.apiBaseUrl}/public/mentor-notes`).pipe(
      map((r) => r.data),
      catchError(() => of([]))
    );
  }

  getPublicAptitudePapers(): Observable<MentorAptitudePaperItem[]> {
    return this.http
      .get<ApiResponse<MentorAptitudePaperItem[]>>(`${environment.apiBaseUrl}/public/aptitude-papers`)
      .pipe(
        map((r) => r.data),
        catchError(() => of([]))
      );
  }

  getBatches(): Observable<AdminBatchItem[]> {
    return this.http.get<ApiResponse<AdminBatchItem[]>>(`${this.adminUrl}/batches`).pipe(map((r) => r.data));
  }

  createBatch(payload: {
    courseId: number;
    batchCode: string;
    batchName: string;
    startDate: string;
    scheduleText: string;
    deliveryMode: string;
    centreName: string;
    capacity: number;
  }): Observable<AdminBatchItem> {
    return this.http
      .post<ApiResponse<AdminBatchItem>>(`${this.adminUrl}/batches`, payload)
      .pipe(map((r) => r.data));
  }

  updateBatch(id: number, payload: Partial<AdminBatchItem>): Observable<AdminBatchItem> {
    return this.http
      .patch<ApiResponse<AdminBatchItem>>(`${this.adminUrl}/batches/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  getJobs(): Observable<AdminJobItem[]> {
    return this.http.get<ApiResponse<AdminJobItem[]>>(`${this.adminUrl}/placements/jobs`).pipe(map((r) => r.data));
  }

  getJobApplications(): Observable<AdminJobApplicationItem[]> {
    return this.http
      .get<ApiResponse<AdminJobApplicationItem[]>>(`${this.adminUrl}/placements/applications`)
      .pipe(map((r) => r.data));
  }

  updateJobApplication(id: number, payload: { status: string; notes?: string }): Observable<AdminJobApplicationItem> {
    return this.http
      .patch<ApiResponse<AdminJobApplicationItem>>(`${this.adminUrl}/placements/applications/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  getPlacedStudents(): Observable<PlacedStudent[]> {
    return this.http
      .get<ApiResponse<PlacedStudent[]>>(`${this.adminUrl}/placements/students`)
      .pipe(map((r) => r.data));
  }

  createPlacedStudent(payload: {
    studentName: string;
    studentPhotoUrl?: string | null;
    companyName: string;
    companyLogoUrl?: string | null;
    positionTitle: string;
    courseTitle?: string | null;
    packageOffered?: string | null;
    quote?: string | null;
    published?: boolean;
    displayOrder?: number;
  }): Observable<PlacedStudent> {
    return this.http
      .post<ApiResponse<PlacedStudent>>(`${this.adminUrl}/placements/students`, payload)
      .pipe(map((r) => r.data));
  }

  updatePlacedStudent(
    id: number,
    payload: {
      studentName: string;
      studentPhotoUrl?: string | null;
      companyName: string;
      companyLogoUrl?: string | null;
      positionTitle: string;
      courseTitle?: string | null;
      packageOffered?: string | null;
      quote?: string | null;
      published?: boolean;
      displayOrder?: number;
    }
  ): Observable<PlacedStudent> {
    return this.http
      .put<ApiResponse<PlacedStudent>>(`${this.adminUrl}/placements/students/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  togglePlacedStudentPublish(id: number, published: boolean): Observable<PlacedStudent> {
    return this.http
      .patch<ApiResponse<PlacedStudent>>(`${this.adminUrl}/placements/students/${id}/publish`, { published })
      .pipe(map((r) => r.data));
  }

  deletePlacedStudent(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.adminUrl}/placements/students/${id}`).pipe(map(() => void 0));
  }

  uploadPlacementMedia(file: File): Observable<{ url: string; fileName: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<ApiResponse<{ url: string; fileName: string }>>(`${this.adminUrl}/placements/media`, formData)
      .pipe(map((r) => r.data));
  }
}

