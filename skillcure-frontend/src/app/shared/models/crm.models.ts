export const LEAD_STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'NOT_CONTACTED', label: 'Not Contacted' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'INTERESTED', label: 'Interested' },
  { value: 'FOLLOW_UP_REQUIRED', label: 'Follow-up Required' },
  { value: 'ADMISSION_IN_PROGRESS', label: 'Admission in Progress' },
  { value: 'CONVERTED', label: 'Converted' },
  { value: 'NOT_INTERESTED', label: 'Not Interested' },
  { value: 'LOST', label: 'Lost' }
] as const;

export interface CrmLead {
  id: number;
  metaLeadId: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  courseId: number | null;
  courseInterest: string | null;
  sourceCode: string | null;
  sourceName: string | null;
  platform: string;
  pageId: string | null;
  formId: string | null;
  campaignId: string | null;
  campaignName: string | null;
  adSetId: string | null;
  adId: string | null;
  assignedToUserId: number | null;
  assignedToName: string | null;
  managerId: number | null;
  managerName: string | null;
  status: string;
  remarks: string | null;
  nextFollowUpAt: string | null;
  lastContactedAt: string | null;
  metaCreatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadPageResponse {
  items: CrmLead[];
  totalElements: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface LeadNote {
  id: number;
  leadId: number;
  staffId: number;
  staffName: string;
  note: string;
  isInternal: boolean;
  createdAt: string;
}

export interface FollowUpItem {
  id: number;
  leadId: number;
  leadName: string;
  leadPhone: string;
  courseInterest: string | null;
  leadStatus: string;
  staffId: number;
  staffName: string;
  scheduledAt: string;
  notes: string | null;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  completedAt: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: number;
  staffId: number | null;
  staffName: string;
  action: string;
  entityType: string;
  entityId: number;
  details: string | null;
  createdAt: string;
}

export interface LeadDetailResponse {
  lead: CrmLead;
  notes: LeadNote[];
  followUps: FollowUpItem[];
  auditLogs: AuditLogItem[];
}

export interface DateCountPoint {
  date: string;
  count: number;
}

export interface LabelCountPoint {
  label: string;
  count: number;
}

export interface CampaignMetric {
  campaignId: string;
  campaignName: string;
  platform: string;
  totalLeads: number;
  interestedLeads: number;
  convertedLeads: number;
  conversionRatePercent: number;
}

export interface StaffPerformance {
  staffId: number;
  staffName: string;
  role: string;
  available: boolean;
  totalAssigned: number;
  contactedOrInterested: number;
  converted: number;
  conversionRatePercent: number;
}

export interface CrmAnalytics {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  interestedLeads: number;
  convertedLeads: number;
  lostLeads: number;
  todayLeads: number;
  pendingFollowUps: number;
  overdueFollowUps: number;
  todayFollowUps: number;
  leadsByDate: DateCountPoint[];
  platformDistribution: LabelCountPoint[];
  statusDistribution: LabelCountPoint[];
  campaignPerformance: CampaignMetric[];
  staffConversion: StaffPerformance[];
}

export interface CounsellorOption {
  id: number;
  fullName: string;
  email: string;
  role: string;
  availableForAssignment: boolean;
  managerId: number | null;
  managerName: string | null;
  openLeadsCount: number;
}

export interface AssignmentRules {
  roundRobinEnabled: boolean;
  defaultAssigneeUserId: number | null;
  defaultAssigneeName: string | null;
  counsellors: CounsellorOption[];
}

export interface MetaSettings {
  enabled: boolean;
  pageId: string | null;
  pageName: string | null;
  formIds: string | null;
  webhookSubscribed: boolean;
  roundRobinEnabled: boolean;
  defaultAssigneeUserId: number | null;
  defaultAssigneeName: string | null;
  verifyTokenConfigured: boolean;
  appSecretConfigured: boolean;
  accessTokenConfigured: boolean;
  pushApiKeyConfigured: boolean;
  maskedAccessToken: string;
  graphApiVersion: string;
  webhookEndpointPath: string;
  pushEndpointPath: string;
  lastWebhookAt: string | null;
  lastWebhookError: string | null;
  lastLeadReceivedAt: string | null;
}

export interface WebhookLogItem {
  id: number;
  eventId: string | null;
  metaLeadId: string | null;
  pageId: string | null;
  formId: string | null;
  platform: string | null;
  processingStatus: string;
  httpStatus: number | null;
  errorMessage: string | null;
  retryCount: number;
  receivedAt: string;
  processedAt: string | null;
}

export interface MetaConnectionTestResult {
  connected: boolean;
  pageId: string | null;
  pageName: string | null;
  message: string;
}
