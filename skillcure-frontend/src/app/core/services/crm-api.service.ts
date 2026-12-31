import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models/public.models';
import {
  AssignmentRules,
  CampaignMetric,
  CounsellorOption,
  CrmAnalytics,
  CrmLead,
  FollowUpItem,
  LeadDetailResponse,
  LeadNote,
  LeadPageResponse,
  MetaConnectionTestResult,
  MetaSettings,
  WebhookLogItem
} from '../../shared/models/crm.models';

export interface LeadSearchFilters {
  search?: string;
  courseId?: number | null;
  platform?: string;
  status?: string;
  assignedToUserId?: number | null;
  dateFrom?: string;
  dateTo?: string;
  scope?: 'all' | 'mine';
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class CrmApiService {
  private readonly http = inject(HttpClient);
  private readonly crmUrl = `${environment.apiBaseUrl}/admin/crm`;
  private readonly metaUrl = `${environment.apiBaseUrl}/admin/meta`;

  getAnalytics(): Observable<CrmAnalytics> {
    return this.http.get<ApiResponse<CrmAnalytics>>(`${this.crmUrl}/analytics`).pipe(map((r) => r.data));
  }

  searchLeads(filters: LeadSearchFilters): Observable<LeadPageResponse> {
    const params = this.buildFilterParams(filters);
    return this.http.get<ApiResponse<LeadPageResponse>>(`${this.crmUrl}/leads`, { params }).pipe(map((r) => r.data));
  }

  exportLeadsCsv(filters: LeadSearchFilters): Observable<Blob> {
    const params = this.buildFilterParams(filters);
    return this.http.get(`${this.crmUrl}/leads/export`, { params, responseType: 'blob' });
  }

  getLeadDetails(id: number): Observable<LeadDetailResponse> {
    return this.http.get<ApiResponse<LeadDetailResponse>>(`${this.crmUrl}/leads/${id}`).pipe(map((r) => r.data));
  }

  createManualLead(payload: {
    fullName: string;
    phone: string;
    email?: string;
    courseId?: number | null;
    courseInterest?: string;
    platform?: string;
    campaignName?: string;
    assignedToUserId?: number | null;
    remarks?: string;
  }): Observable<CrmLead> {
    return this.http.post<ApiResponse<CrmLead>>(`${this.crmUrl}/leads`, payload).pipe(map((r) => r.data));
  }

  updateLead(
    id: number,
    payload: {
      fullName?: string;
      phone?: string;
      email?: string;
      courseId?: number | null;
      courseInterest?: string;
      status?: string;
      remarks?: string;
      assignedToUserId?: number | null;
      clearAssignee?: boolean;
    }
  ): Observable<CrmLead> {
    return this.http.patch<ApiResponse<CrmLead>>(`${this.crmUrl}/leads/${id}`, payload).pipe(map((r) => r.data));
  }

  bulkAssignLeads(leadIds: number[], assignedToUserId: number): Observable<{ assignedCount: number }> {
    return this.http
      .post<ApiResponse<{ assignedCount: number }>>(`${this.crmUrl}/leads/bulk-assign`, { leadIds, assignedToUserId })
      .pipe(map((r) => r.data));
  }

  addNote(leadId: number, note: string, isInternal = true): Observable<LeadNote> {
    return this.http
      .post<ApiResponse<LeadNote>>(`${this.crmUrl}/leads/${leadId}/notes`, { note, isInternal })
      .pipe(map((r) => r.data));
  }

  logCall(
    leadId: number,
    payload: {
      outcome: string;
      remark?: string;
      status?: string;
      nextFollowUpAt?: string;
      followUpNotes?: string;
    },
  ): Observable<LeadDetailResponse> {
    return this.http
      .post<ApiResponse<LeadDetailResponse>>(`${this.crmUrl}/leads/${leadId}/call`, payload)
      .pipe(map((r) => r.data));
  }

  listFollowUps(bucket: 'ALL' | 'TODAY' | 'OVERDUE' | 'UPCOMING' | 'COMPLETED' = 'ALL'): Observable<FollowUpItem[]> {
    const params = new HttpParams().set('bucket', bucket);
    return this.http
      .get<ApiResponse<FollowUpItem[]>>(`${this.crmUrl}/follow-ups`, { params })
      .pipe(map((r) => r.data));
  }

  scheduleFollowUp(
    leadId: number,
    payload: { scheduledAt: string; notes?: string; staffId?: number | null }
  ): Observable<FollowUpItem> {
    return this.http
      .post<ApiResponse<FollowUpItem>>(`${this.crmUrl}/leads/${leadId}/follow-ups`, payload)
      .pipe(map((r) => r.data));
  }

  updateFollowUp(
    followUpId: number,
    payload: { scheduledAt?: string; notes?: string; status?: 'PENDING' | 'COMPLETED' | 'CANCELLED' }
  ): Observable<FollowUpItem> {
    return this.http
      .patch<ApiResponse<FollowUpItem>>(`${this.crmUrl}/follow-ups/${followUpId}`, payload)
      .pipe(map((r) => r.data));
  }

  getCampaigns(): Observable<CampaignMetric[]> {
    return this.http.get<ApiResponse<CampaignMetric[]>>(`${this.crmUrl}/campaigns`).pipe(map((r) => r.data));
  }

  getCounsellors(): Observable<CounsellorOption[]> {
    return this.http.get<ApiResponse<CounsellorOption[]>>(`${this.crmUrl}/counsellors`).pipe(map((r) => r.data));
  }

  getAssignmentRules(): Observable<AssignmentRules> {
    return this.http.get<ApiResponse<AssignmentRules>>(`${this.crmUrl}/assignment-rules`).pipe(map((r) => r.data));
  }

  updateAssignmentRules(payload: {
    roundRobinEnabled?: boolean;
    defaultAssigneeUserId?: number | null;
  }): Observable<AssignmentRules> {
    return this.http
      .put<ApiResponse<AssignmentRules>>(`${this.crmUrl}/assignment-rules`, payload)
      .pipe(map((r) => r.data));
  }

  // Meta Integration Admin APIs
  getMetaSettings(): Observable<MetaSettings> {
    return this.http.get<ApiResponse<MetaSettings>>(`${this.metaUrl}/settings`).pipe(map((r) => r.data));
  }

  updateMetaSettings(payload: {
    enabled?: boolean;
    pageId?: string;
    pageName?: string;
    formIds?: string;
    webhookSubscribed?: boolean;
    roundRobinEnabled?: boolean;
    defaultAssigneeUserId?: number | null;
  }): Observable<MetaSettings> {
    return this.http.put<ApiResponse<MetaSettings>>(`${this.metaUrl}/settings`, payload).pipe(map((r) => r.data));
  }

  testMetaConnection(pageId?: string): Observable<MetaConnectionTestResult> {
    let params = new HttpParams();
    if (pageId) params = params.set('pageId', pageId);
    return this.http
      .post<ApiResponse<MetaConnectionTestResult>>(`${this.metaUrl}/test-connection`, {}, { params })
      .pipe(map((r) => r.data));
  }

  listWebhookLogs(): Observable<WebhookLogItem[]> {
    return this.http.get<ApiResponse<WebhookLogItem[]>>(`${this.metaUrl}/logs`).pipe(map((r) => r.data));
  }

  retryWebhookLog(logId: number): Observable<WebhookLogItem> {
    return this.http.post<ApiResponse<WebhookLogItem>>(`${this.metaUrl}/logs/${logId}/retry`, {}).pipe(map((r) => r.data));
  }

  simulateMetaLead(payload: {
    metaLeadId: string;
    fullName: string;
    phone: string;
    email?: string;
    courseInterest?: string;
    platform: string;
    pageId?: string;
    formId?: string;
    campaignId?: string;
    campaignName?: string;
    adSetId?: string;
    adId?: string;
  }): Observable<CrmLead> {
    return this.http.post<ApiResponse<CrmLead>>(`${this.metaUrl}/simulate`, payload).pipe(map((r) => r.data));
  }

  private buildFilterParams(filters: LeadSearchFilters): HttpParams {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.courseId) params = params.set('courseId', String(filters.courseId));
    if (filters.platform) params = params.set('platform', filters.platform);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.assignedToUserId) params = params.set('assignedToUserId', String(filters.assignedToUserId));
    if (filters.dateFrom) params = params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params = params.set('dateTo', filters.dateTo);
    if (filters.scope) params = params.set('scope', filters.scope);
    if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
    if (filters.sortDir) params = params.set('sortDir', filters.sortDir);
    if (filters.page !== undefined) params = params.set('page', String(filters.page));
    if (filters.size !== undefined) params = params.set('size', String(filters.size));
    return params;
  }
}
