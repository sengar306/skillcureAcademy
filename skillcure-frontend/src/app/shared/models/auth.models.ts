export type UserType = 'STUDENT' | 'STAFF';

export type UserRole =
  | 'STUDENT'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'COUNSELLOR'
  | 'TRAINER'
  | 'PLACEMENT_MANAGER';

export type StudentStatus =
  | 'STUDENT'
  | 'FRESHER'
  | 'WORKING_PROFESSIONAL'
  | 'CAREER_SWITCHER';

export interface UserSummary {
  id: number;
  userType: UserType;
  role: UserRole;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  active: boolean;
  onboardingCompleted: boolean;
}

export interface SendOtpResponse {
  phone: string;
  expiresInSeconds: number;
  existingAccount: boolean;
  devOtp: string | null;
}

export interface SendEmailOtpResponse {
  email: string;
  expiresInSeconds: number;
  existingAccount: boolean;
  devOtp: string | null;
}

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface StudentAuthConfig {
  emailOtpEnabled: boolean;
  firebaseEnabled: boolean;
  firebase: FirebaseWebConfig | null;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: UserSummary;
  onboardingRequired: boolean;
}

export interface StudentProfile {
  userId: number;
  phone: string | null;
  onboardingCompleted: boolean;
  fullName: string | null;
  email: string | null;
  city: string | null;
  whatsappConsent: boolean;
  collegeName: string | null;
  degree: string | null;
  graduationYear: number | null;
  currentStatus: StudentStatus;
  experienceYears: number | null;
  currentCompany: string | null;
  interestedCourseId: number | null;
  interestedCourseTitle: string | null;
  careerTrack: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
}

export interface StudentOnboardingPayload {
  fullName: string;
  email: string;
  city: string;
  whatsappConsent: boolean;
  collegeName?: string;
  degree?: string;
  graduationYear?: number | null;
  currentStatus: StudentStatus;
  experienceYears?: number | null;
  currentCompany?: string;
  interestedCourseId?: number | null;
  careerTrack?: string;
  resumeUrl?: string;
  resumeFileName?: string;
}

export interface EnrollmentItem {
  id: number;
  courseId: number;
  courseTitle: string;
  courseSlug: string;
  categoryName: string;
  deliveryMode: string;
  duration: string;
  batchId: number | null;
  batchCode: string | null;
  batchName: string | null;
  scheduleText: string | null;
  trainerName: string | null;
  enrollmentStatus: string;
  progressPercent: number;
  attendancePercent: number;
  enrolledAt: string;
}

export interface StudentJobItem {
  jobId: number;
  companyName: string;
  companyIndustry: string | null;
  roleTitle: string;
  location: string;
  ctcRange: string | null;
  eligibility: string | null;
  driveDate: string | null;
  applied: boolean;
  applicationStatus: string | null;
  appliedAt: string | null;
}

export interface StudentDashboardData {
  profile: StudentProfile;
  stats: {
    enrolledCoursesCount: number;
    averageProgressPercent: number;
    averageAttendancePercent: number;
    jobApplicationsCount: number;
    profileCompletionPercent: number;
  };
  enrollments: EnrollmentItem[];
  recommendedCourses: Array<{
    id: number;
    title: string;
    slug: string;
    shortDescription: string;
    duration: string;
    deliveryMode: string;
    level: string;
    publishedFee: number;
    popular: boolean;
    categoryName: string;
    categorySlug: string;
  }>;
  upcomingBatches: Array<{
    id: number;
    batchCode: string;
    batchName: string;
    courseTitle: string;
    startDate: string;
    scheduleText: string;
    deliveryMode: string;
    centreName: string;
    seatsRemaining: number;
    trainerName: string | null;
  }>;
  placementDrives: StudentJobItem[];
}

export interface ResumeUploadResponse {
  resumeUrl: string;
  resumeFileName: string;
}

export interface StaffUser {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  active: boolean;
  availableForAssignment: boolean;
  managerId: number | null;
  managerName: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface LeadItem {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  courseId: number | null;
  courseTitle: string | null;
  sourceName: string | null;
  status: string;
  remarks: string | null;
  assignedToUserId: number | null;
  assignedToName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStudentItem {
  userId: number;
  phone: string;
  active: boolean;
  onboardingCompleted: boolean;
  fullName: string | null;
  email: string | null;
  city: string | null;
  collegeName: string | null;
  degree: string | null;
  graduationYear: number | null;
  currentStatus: StudentStatus | null;
  experienceYears: number | null;
  currentCompany: string | null;
  interestedCourseTitle: string | null;
  careerTrack: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
  enrollments: EnrollmentItem[];
  createdAt: string;
}

export interface AdminCourseItem {
  id: number;
  categoryId: number;
  categoryName: string;
  title: string;
  slug: string;
  shortDescription: string;
  duration: string;
  deliveryMode: string;
  level: string;
  publishedFee: number;
  popular: boolean;
  published: boolean;
}

export interface AdminBatchItem {
  id: number;
  courseId: number;
  courseTitle: string;
  trainerId: number | null;
  trainerName: string | null;
  batchCode: string;
  batchName: string;
  startDate: string;
  endDate: string | null;
  scheduleText: string;
  deliveryMode: string;
  centreName: string;
  capacity: number;
  seatsRemaining: number;
  status: string;
  isPublic: boolean;
}

export interface AdminJobItem {
  id: number;
  companyId: number;
  companyName: string;
  roleTitle: string;
  location: string;
  ctcRange: string | null;
  eligibility: string | null;
  driveDate: string | null;
  isPublic: boolean;
}

export interface AdminJobApplicationItem {
  id: number;
  studentUserId: number;
  studentName: string | null;
  studentPhone: string | null;
  studentEmail: string | null;
  jobId: number;
  companyName: string;
  roleTitle: string;
  status: string;
  notes: string | null;
  appliedAt: string;
}

export interface AdminDashboardSummary {
  role: UserRole;
  allowedModules: string[];
  totalLeads: number;
  newLeads: number;
  totalStudents: number;
  onboardedStudents: number;
  totalEnrollments: number;
  publishedCourses: number;
  upcomingBatches: number;
  activeJobDrives: number;
  totalJobApplications: number;
  totalStaff: number;
  recentLeads: LeadItem[];
  recentApplications: AdminJobApplicationItem[];
}

