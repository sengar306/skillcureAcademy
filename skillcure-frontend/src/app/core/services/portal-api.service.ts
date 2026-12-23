import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { DEMO_STUDENT_DASHBOARD } from '../data/fallback-student-data';
import { ApiResponse } from '../../shared/models/public.models';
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

  updateCourse(id: number, payload: Partial<AdminCourseItem>): Observable<AdminCourseItem> {
    return this.http
      .patch<ApiResponse<AdminCourseItem>>(`${this.adminUrl}/courses/${id}`, payload)
      .pipe(map((r) => r.data));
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
}

