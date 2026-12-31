export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface CourseCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface CourseSummary {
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
  brochureUrl: string;
  techStack?: string[];
  projectsCount?: string;
  classesInfo?: string;
  nextBatchDate?: string;
  cardTheme?: 'purple' | 'blue' | 'green';
  ribbonText?: string;
}

export interface TrainerProfile {
  id: number;
  fullName: string;
  headline: string;
  bio: string;
  experienceYears: number;
  specialization: string;
}

export interface CourseModule {
  id: number;
  moduleNumber: number;
  title: string;
  summary: string;
  durationHours: number;
  topics: string[];
}

export interface PublicBatch {
  id: number;
  batchCode: string;
  batchName: string;
  courseId: number;
  courseTitle: string;
  courseSlug: string;
  startDate: string;
  endDate: string | null;
  scheduleText: string;
  timezone: string;
  deliveryMode: string;
  centreName: string;
  capacity: number;
  seatsRemaining: number;
  status: string;
  trainerName: string | null;
}

export interface FaqItem {
  id: number;
  courseId?: number | null;
  category?: string;
  question: string;
  answer: string;
}

export interface CourseDetail {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  overview: string;
  duration: string;
  deliveryMode: string;
  level: string;
  publishedFee: number;
  techStack?: string[];
  projectsCount?: string;
  classesInfo?: string;
  eligibility: string;
  certificationDetails: string;
  learningOutcomes: string[];
  projectsSummary: string;
  brochureUrl: string;
  categoryName: string;
  categorySlug: string;
  trainer: TrainerProfile | null;
  modules: CourseModule[];
  upcomingBatches: PublicBatch[];
  faqs: FaqItem[];
}

export interface PartnerCompany {
  id: number;
  name: string;
  industry: string;
  logoText: string;
}

export interface HiringDrive {
  id: number;
  companyName: string;
  roleTitle: string;
  location: string;
  ctcRange: string;
  eligibility: string;
  driveDate: string;
}

export interface Testimonial {
  id: number;
  studentName: string;
  courseTitle: string;
  placedRole: string;
  companyName: string;
  quote: string;
  rating: number;
}

export interface PlacedStudent {
  id: number;
  studentName: string;
  studentPhotoUrl: string | null;
  companyName: string;
  companyLogoUrl: string | null;
  positionTitle: string;
  courseTitle: string | null;
  packageOffered: string | null;
  quote: string | null;
  published: boolean;
  displayOrder: number;
}

export interface PlacementHighlights {
  partners: PartnerCompany[];
  hiringDrives: HiringDrive[];
  testimonials: Testimonial[];
  placedStudents?: PlacedStudent[];
}

export interface EnquiryRequest {
  fullName: string;
  phone: string;
  email?: string;
  courseSlug?: string;
  sourceCode?: string;
  remarks?: string;
  consentStatus: boolean;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  pageUrl?: string;
}

export interface EnquiryResponse {
  leadId: number;
  status: string;
  duplicateSubmission: boolean;
  message: string;
}

export interface ContactRequest {
  fullName: string;
  phone: string;
  email: string;
  centrePreference?: string;
  subject: string;
  message: string;
  consentStatus: boolean;
}

export interface ContactResponse {
  id: number;
  message: string;
}

