import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models/public.models';
import { AuthResponse, SendEmailOtpResponse, SendOtpResponse, StudentAuthConfig, UserSummary } from '../../shared/models/auth.models';

const TOKEN_KEY = 'skillcure_auth_token';
const USER_KEY = 'skillcure_auth_user';
const DEMO_KEY = 'skillcure_demo_student';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly userSignal = signal<UserSummary | null>(this.readStoredUser());
  private readonly demoSignal = signal<boolean>(this.readDemoFlag());

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isDemoStudent = this.demoSignal.asReadonly();
  readonly isAuthenticated = computed(() => {
    const usr = this.userSignal();
    if (!usr) return false;
    if (this.demoSignal() && usr.userType === 'STUDENT') return true;
    const tok = this.tokenSignal();
    if (!tok) return false;
    return !this.isTokenExpired(tok);
  });
  readonly isStudent = computed(() => this.userSignal()?.userType === 'STUDENT');
  readonly isStaff = computed(() => this.userSignal()?.userType === 'STAFF');
  readonly onboardingRequired = computed(
    () => this.isStudent() && !this.userSignal()?.onboardingCompleted
  );

  getStudentAuthConfig(): Observable<StudentAuthConfig> {
    return this.http
      .get<ApiResponse<StudentAuthConfig>>(`${this.baseUrl}/student/config`)
      .pipe(map((res) => res.data));
  }

  sendStudentEmailOtp(email: string): Observable<SendEmailOtpResponse> {
    return this.http
      .post<ApiResponse<SendEmailOtpResponse>>(`${this.baseUrl}/student/send-email-otp`, { email })
      .pipe(map((res) => res.data));
  }

  verifyStudentEmailOtp(email: string, otp: string): Observable<AuthResponse> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.baseUrl}/student/verify-email-otp`, { email, otp })
      .pipe(
        map((res) => res.data),
        tap((auth) => this.persistSession(auth.accessToken, auth.user))
      );
  }

  sendStudentOtp(phone: string): Observable<SendOtpResponse> {
    return this.http
      .post<ApiResponse<SendOtpResponse>>(`${this.baseUrl}/student/send-otp`, { phone })
      .pipe(map((res) => res.data));
  }

  verifyStudentOtp(phone: string, otp: string): Observable<AuthResponse> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.baseUrl}/student/verify-otp`, { phone, otp })
      .pipe(
        map((res) => res.data),
        tap((auth) => this.persistSession(auth.accessToken, auth.user))
      );
  }

  firebaseStudentLogin(idToken: string): Observable<AuthResponse> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.baseUrl}/student/firebase-login`, { idToken })
      .pipe(
        map((res) => res.data),
        tap((auth) => this.persistSession(auth.accessToken, auth.user))
      );
  }

  staffLogin(email: string, password: string, rememberMe = false): Observable<AuthResponse> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.baseUrl}/staff/login`, { email, password, rememberMe })
      .pipe(
        map((res) => res.data),
        tap((auth) => this.persistSession(auth.accessToken, auth.user))
      );
  }

  forgotStaffPassword(email: string): Observable<{ message: string; devResetCode: string | null }> {
    return this.http
      .post<ApiResponse<{ message: string; devResetCode: string | null }>>(`${this.baseUrl}/staff/forgot-password`, { email })
      .pipe(map((res) => res.data));
  }

  resetStaffPassword(email: string, resetCode: string, newPassword: string): Observable<void> {
    return this.http
      .post<ApiResponse<void>>(`${this.baseUrl}/staff/reset-password`, { email, resetCode, newPassword })
      .pipe(map(() => void 0));
  }

  refreshMe(): Observable<UserSummary> {
    return this.http.get<ApiResponse<UserSummary>>(`${this.baseUrl}/me`).pipe(
      map((res) => res.data),
      tap((user) => this.updateUser(user))
    );
  }

  markOnboardingComplete(fullName: string, email: string): void {
    const current = this.userSignal();
    if (!current) return;
    this.updateUser({
      ...current,
      fullName,
      email,
      onboardingCompleted: true
    });
  }

  updateUser(user: UserSummary): void {
    this.userSignal.set(user);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors
    }
  }

  getDefaultRoute(): string {
    const user = this.userSignal();
    if (!user) return '/login';
    if (user.userType === 'STAFF') return '/admin/dashboard';
    return user.onboardingCompleted ? '/student/dashboard' : '/student/onboarding';
  }

  startStudentDemoSession(): void {
    const demoUser: UserSummary = {
      id: 0,
      userType: 'STUDENT',
      role: 'STUDENT',
      fullName: 'Aarav Sharma (Demo)',
      email: 'demo.student@skillcureacademy.com',
      phone: '+91 98765 43210',
      active: true,
      onboardingCompleted: true
    };
    this.tokenSignal.set(null);
    this.demoSignal.set(true);
    this.userSignal.set(demoUser);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.setItem(DEMO_KEY, 'true');
      localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    } catch {
      // Ignore storage errors
    }
  }

  logout(redirectTo = '/'): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    this.demoSignal.set(false);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(DEMO_KEY);
    } catch {
      // Ignore storage errors
    }
    void this.router.navigateByUrl(redirectTo);
  }

  private persistSession(token: string, user: UserSummary): void {
    this.demoSignal.set(false);
    this.tokenSignal.set(token);
    this.userSignal.set(user);
    try {
      localStorage.removeItem(DEMO_KEY);
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors
    }
  }

  private readDemoFlag(): boolean {
    try {
      return localStorage.getItem(DEMO_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private readStoredToken(): string | null {
    try {
      const tok = localStorage.getItem(TOKEN_KEY);
      if (tok && this.isTokenExpired(tok)) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return tok;
    } catch {
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64)) as { exp?: number };
      if (!payload.exp) return false;
      return Date.now() >= payload.exp * 1000;
    } catch {
      return false;
    }
  }

  private readStoredUser(): UserSummary | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  }
}

