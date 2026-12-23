import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmApiService, LeadSearchFilters } from '../../../core/services/crm-api.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  CounsellorOption,
  CrmLead,
  LEAD_STATUS_OPTIONS,
  LeadPageResponse
} from '../../../shared/models/crm.models';
import { AdminCourseItem } from '../../../shared/models/auth.models';
import { LeadDetailsComponent } from './lead-details.component';

@Component({
  selector: 'app-lead-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LeadDetailsComponent],
  template: `
    <div class="lead-list-shell">
      <div class="toolbar-card">
        <div class="toolbar-top">
          <div class="search-box">
            <input
              type="search"
              [(ngModel)]="filters.search"
              (keyup.enter)="applyFilters()"
              placeholder="Search name, phone, email, Meta ID, campaign..."
            />
            <button type="button" class="btn-navy" (click)="applyFilters()">Search</button>
          </div>
          <div class="toolbar-actions">
            @if (canAssign) {
              <button type="button" class="btn-gold" (click)="showAddModal.set(true)">+ New Lead</button>
              <button type="button" class="btn-outline" (click)="exportCsv()">Export CSV</button>
            }
          </div>
        </div>

        <div class="filters-row">
          <select [(ngModel)]="filters.platform" (ngModelChange)="applyFilters()">
            <option value="">All Platforms</option>
            <option value="FACEBOOK">Facebook Ads</option>
            <option value="INSTAGRAM">Instagram Ads</option>
            <option value="WEBSITE">Website</option>
            <option value="MANUAL">Manual</option>
          </select>

          <select [(ngModel)]="filters.status" (ngModelChange)="applyFilters()">
            <option value="">All Statuses</option>
            @for (st of statusOptions; track st.value) {
              <option [value]="st.value">{{ st.label }}</option>
            }
          </select>

          <select [(ngModel)]="filters.courseId" (ngModelChange)="applyFilters()">
            <option [ngValue]="null">All Courses</option>
            @for (c of courses(); track c.id) {
              <option [ngValue]="c.id">{{ c.title }}</option>
            }
          </select>

          @if (canAssign && scope !== 'mine') {
            <select [(ngModel)]="filters.assignedToUserId" (ngModelChange)="applyFilters()">
              <option [ngValue]="null">All Counsellors</option>
              @for (c of counsellors(); track c.id) {
                <option [ngValue]="c.id">{{ c.fullName }}</option>
              }
            </select>
          }

          <input type="date" [(ngModel)]="filters.dateFrom" (change)="applyFilters()" aria-label="From date" />
          <input type="date" [(ngModel)]="filters.dateTo" (change)="applyFilters()" aria-label="To date" />

          <button type="button" class="link-reset" (click)="resetFilters()">Reset</button>
        </div>

        @if (canAssign && selectedIds().size > 0) {
          <div class="bulk-bar">
            <span><strong>{{ selectedIds().size }}</strong> lead(s) selected</span>
            <select [(ngModel)]="bulkTargetId">
              <option [ngValue]="null">Assign to counsellor...</option>
              @for (c of counsellors(); track c.id) {
                <option [ngValue]="c.id">{{ c.fullName }} ({{ c.openLeadsCount }} open)</option>
              }
            </select>
            <button type="button" class="btn-navy" (click)="runBulkAssign()">Apply Bulk Assign</button>
          </div>
        }
      </div>

      <div class="table-card">
        @if (loading()) {
          <div class="empty-box">Loading leads...</div>
        } @else if (pageData().items.length === 0) {
          <div class="empty-box">No leads match the current filters.</div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  @if (canAssign) {
                    <th class="chk-col"><input type="checkbox" [checked]="allSelected()" (change)="toggleAll($event)" /></th>
                  }
                  <th (click)="sortBy('id')" class="sortable">Lead ID</th>
                  <th (click)="sortBy('fullName')" class="sortable">Student Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Course Interested</th>
                  <th (click)="sortBy('platform')" class="sortable">Lead Source</th>
                  <th>Campaign</th>
                  <th>Assigned Staff</th>
                  <th (click)="sortBy('status')" class="sortable">Lead Status</th>
                  <th (click)="sortBy('createdAt')" class="sortable">Created Date</th>
                  <th (click)="sortBy('nextFollowUpAt')" class="sortable">Next Follow-up</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (l of pageData().items; track l.id) {
                  <tr>
                    @if (canAssign) {
                      <td><input type="checkbox" [checked]="selectedIds().has(l.id)" (change)="toggleOne(l.id)" /></td>
                    }
                    <td class="mono">#{{ l.id }}</td>
                    <td>
                      <button type="button" class="name-link" (click)="openLead(l.id)">{{ l.fullName }}</button>
                      @if (l.metaLeadId) {
                        <small class="meta-id">Meta: {{ l.metaLeadId }}</small>
                      }
                    </td>
                    <td class="mono">{{ l.phone }}</td>
                    <td>{{ l.email || '—' }}</td>
                    <td>{{ l.courseInterest || 'General' }}</td>
                    <td>
                      <span class="plat-pill" [attr.data-platform]="l.platform">{{ l.platform }}</span>
                    </td>
                    <td>{{ l.campaignName || l.campaignId || '—' }}</td>
                    <td>{{ l.assignedToName || 'Unassigned' }}</td>
                    <td>
                      <select [ngModel]="l.status" (ngModelChange)="quickStatus(l, $event)" class="status-sel">
                        @for (st of statusOptions; track st.value) {
                          <option [value]="st.value">{{ st.label }}</option>
                        }
                      </select>
                    </td>
                    <td>{{ l.createdAt | date:'mediumDate' }}</td>
                    <td>{{ l.nextFollowUpAt ? (l.nextFollowUpAt | date:'short') : '—' }}</td>
                    <td>
                      <button type="button" class="btn-mini" (click)="openLead(l.id)">View</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="pager">
            <span>Showing {{ pageData().items.length }} of {{ pageData().totalElements }} leads</span>
            <div class="pager-btns">
              <button type="button" [disabled]="pageData().page === 0" (click)="goPage(pageData().page - 1)">Prev</button>
              <span>Page {{ pageData().page + 1 }} of {{ Math.max(1, pageData().totalPages) }}</span>
              <button type="button" [disabled]="pageData().page + 1 >= pageData().totalPages" (click)="goPage(pageData().page + 1)">Next</button>
            </div>
          </div>
        }
      </div>
    </div>

    @if (showAddModal()) {
      <div class="modal-backdrop" (click)="showAddModal.set(false)"></div>
      <div class="modal-box" role="dialog" aria-label="Add Manual Lead">
        <div class="modal-head">
          <h3>Create Manual Lead</h3>
          <button type="button" (click)="showAddModal.set(false)">✕</button>
        </div>
        <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="modal-form">
          <label><span>Full Name *</span><input type="text" formControlName="fullName" /></label>
          <label><span>Phone *</span><input type="text" formControlName="phone" /></label>
          <label><span>Email</span><input type="email" formControlName="email" /></label>
          <label>
            <span>Course</span>
            <select formControlName="courseId">
              <option [ngValue]="null">Select course</option>
              @for (c of courses(); track c.id) {
                <option [ngValue]="c.id">{{ c.title }}</option>
              }
            </select>
          </label>
          <label>
            <span>Assign Counsellor</span>
            <select formControlName="assignedToUserId">
              <option [ngValue]="null">Auto-assign (Rules)</option>
              @for (c of counsellors(); track c.id) {
                <option [ngValue]="c.id">{{ c.fullName }}</option>
              }
            </select>
          </label>
          <label><span>Remarks</span><textarea rows="2" formControlName="remarks"></textarea></label>
          <div class="modal-foot">
            <button type="button" class="btn-outline" (click)="showAddModal.set(false)">Cancel</button>
            <button type="submit" class="btn-navy">Create Lead</button>
          </div>
        </form>
      </div>
    }

    <app-lead-details
      [leadId]="activeLeadId()"
      [counsellors]="counsellors()"
      [canAssign]="canAssign"
      (closed)="activeLeadId.set(null)"
      (leadUpdated)="onLeadUpdated()"
    />
  `,
  styles: [`
    .lead-list-shell { display: grid; gap: 14px; }
    .toolbar-card, .table-card {
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 16px;
    }
    .toolbar-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .search-box {
      display: flex;
      gap: 8px;
      flex: 1;
      min-width: 260px;
    }
    .search-box input {
      flex: 1;
      padding: 9px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      font-family: inherit;
      font-size: 0.88rem;
    }
    .toolbar-actions { display: flex; gap: 8px; }
    .filters-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .filters-row select, .filters-row input {
      padding: 7px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.82rem;
      background: #fff;
    }
    .link-reset {
      background: none;
      border: none;
      color: #0b1f3a;
      font-weight: 700;
      font-size: 0.82rem;
      cursor: pointer;
      text-decoration: underline;
    }
    .bulk-bar {
      margin-top: 12px;
      padding: 10px 12px;
      background: #faf8f3;
      border: 1px solid #c59b27;
      border-radius: 7px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 0.84rem;
    }
    .bulk-bar select {
      padding: 6px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
    }
    .btn-navy, .btn-gold, .btn-outline, .btn-mini {
      padding: 8px 13px;
      border-radius: 7px;
      font-family: inherit;
      font-size: 0.83rem;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-navy { background: #0b1f3a; color: #fff; border: 1px solid #0b1f3a; }
    .btn-gold { background: #c59b27; color: #0b1f3a; border: 1px solid #b48a1e; }
    .btn-outline { background: #fff; color: #0b1f3a; border: 1px solid #cbd5e1; }
    .btn-mini { padding: 5px 10px; background: #faf8f3; color: #0b1f3a; border: 1px solid #d6cfc2; font-size: 0.77rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
    th, td { text-align: left; padding: 10px 10px; border-bottom: 1px solid #f1ede4; white-space: nowrap; }
    th { font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; }
    th.sortable { cursor: pointer; }
    th.sortable:hover { color: #0b1f3a; }
    .mono { font-variant-numeric: tabular-nums; }
    .name-link {
      background: none;
      border: none;
      padding: 0;
      color: #0b1f3a;
      font-weight: 700;
      font-size: 0.86rem;
      cursor: pointer;
      text-align: left;
    }
    .name-link:hover { text-decoration: underline; }
    .meta-id { display: block; color: #64748b; font-size: 0.7rem; }
    .plat-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 5px;
      font-size: 0.72rem;
      font-weight: 700;
      background: #f1f5f9;
      color: #334155;
    }
    .plat-pill[data-platform='FACEBOOK'] { background: #e0f2fe; color: #0369a1; }
    .plat-pill[data-platform='INSTAGRAM'] { background: #fce7f3; color: #be185d; }
    .status-sel {
      padding: 4px 8px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 0.78rem;
      background: #fff;
    }
    .pager {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      font-size: 0.82rem;
      color: #475569;
    }
    .pager-btns { display: flex; gap: 10px; align-items: center; }
    .pager-btns button {
      padding: 5px 11px;
      border: 1px solid #cbd5e1;
      background: #fff;
      border-radius: 6px;
      cursor: pointer;
    }
    .pager-btns button:disabled { opacity: 0.45; cursor: not-allowed; }
    .empty-box { padding: 36px; text-align: center; color: #64748b; font-size: 0.9rem; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(11, 31, 58, 0.45); z-index: 980; }
    .modal-box {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(460px, 92vw);
      background: #fff;
      border: 1px solid #e5e1d8;
      border-radius: 12px;
      padding: 20px;
      z-index: 990;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    }
    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .modal-head h3 { margin: 0; color: #0b1f3a; }
    .modal-head button { background: none; border: none; font-size: 1.1rem; cursor: pointer; }
    .modal-form { display: grid; gap: 10px; }
    .modal-form label { display: grid; gap: 4px; font-size: 0.8rem; font-weight: 700; color: #334155; }
    .modal-form input, .modal-form select, .modal-form textarea {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: inherit;
    }
    .modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
  `]
})
export class LeadListComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly crmApi = inject(CrmApiService);
  private readonly portalApi = inject(PortalApiService);
  private readonly toast = inject(ToastService);
  readonly Math = Math;

  @Input() scope: 'all' | 'mine' = 'all';
  @Input() initialSearch = '';
  @Input() canAssign = false;
  @Output() dataChanged = new EventEmitter<void>();

  readonly statusOptions = LEAD_STATUS_OPTIONS;
  readonly loading = signal(false);
  readonly courses = signal<AdminCourseItem[]>([]);
  readonly counsellors = signal<CounsellorOption[]>([]);
  readonly pageData = signal<LeadPageResponse>({ items: [], totalElements: 0, page: 0, size: 15, totalPages: 0 });
  readonly selectedIds = signal<Set<number>>(new Set());
  readonly activeLeadId = signal<number | null>(null);
  readonly showAddModal = signal(false);

  bulkTargetId: number | null = null;
  filters: LeadSearchFilters = {
    search: '',
    courseId: null,
    platform: '',
    status: '',
    assignedToUserId: null,
    dateFrom: '',
    dateTo: '',
    scope: 'all',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0,
    size: 15
  };

  readonly createForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    phone: ['', Validators.required],
    email: [''],
    courseId: [null as number | null],
    assignedToUserId: [null as number | null],
    remarks: ['']
  });

  ngOnInit(): void {
    this.portalApi.getCourses().subscribe({ next: (c) => this.courses.set(c), error: () => {} });
    if (this.canAssign) {
      this.crmApi.getCounsellors().subscribe({ next: (c) => this.counsellors.set(c), error: () => {} });
    }
    this.loadLeads();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['scope'] || changes['initialSearch']) {
      this.filters.scope = this.scope;
      if (changes['initialSearch']) {
        this.filters.search = this.initialSearch;
      }
      this.filters.page = 0;
      this.loadLeads();
    }
  }

  loadLeads(): void {
    this.loading.set(true);
    this.filters.scope = this.scope;
    this.crmApi.searchLeads(this.filters).subscribe({
      next: (res) => {
        this.pageData.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Failed to load leads.');
      }
    });
  }

  applyFilters(): void {
    this.filters.page = 0;
    this.selectedIds.set(new Set());
    this.loadLeads();
  }

  resetFilters(): void {
    this.filters = {
      search: '',
      courseId: null,
      platform: '',
      status: '',
      assignedToUserId: null,
      dateFrom: '',
      dateTo: '',
      scope: this.scope,
      sortBy: 'createdAt',
      sortDir: 'desc',
      page: 0,
      size: 15
    };
    this.loadLeads();
  }

  sortBy(col: string): void {
    if (this.filters.sortBy === col) {
      this.filters.sortDir = this.filters.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.filters.sortBy = col;
      this.filters.sortDir = 'asc';
    }
    this.loadLeads();
  }

  goPage(p: number): void {
    this.filters.page = p;
    this.loadLeads();
  }

  openLead(id: number): void {
    this.activeLeadId.set(id);
  }

  onLeadUpdated(): void {
    this.loadLeads();
    this.dataChanged.emit();
  }

  quickStatus(lead: CrmLead, nextStatus: string): void {
    this.crmApi.updateLead(lead.id, { status: nextStatus }).subscribe({
      next: (updated) => {
        lead.status = updated.status;
        this.toast.success(`Updated status for ${lead.fullName}.`);
        this.dataChanged.emit();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update lead status.')
    });
  }

  allSelected(): boolean {
    const items = this.pageData().items;
    return items.length > 0 && items.every((i) => this.selectedIds().has(i.id));
  }

  toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const next = new Set(this.selectedIds());
    for (const item of this.pageData().items) {
      if (checked) next.add(item.id);
      else next.delete(item.id);
    }
    this.selectedIds.set(next);
  }

  toggleOne(id: number): void {
    const next = new Set(this.selectedIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selectedIds.set(next);
  }

  runBulkAssign(): void {
    if (!this.bulkTargetId || this.selectedIds().size === 0) {
      this.toast.error('Select leads and a counsellor first.');
      return;
    }
    const ids = Array.from(this.selectedIds());
    this.crmApi.bulkAssignLeads(ids, this.bulkTargetId).subscribe({
      next: (res) => {
        this.toast.success(`Assigned ${res.assignedCount} lead(s).`);
        this.selectedIds.set(new Set());
        this.loadLeads();
        this.dataChanged.emit();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Bulk assignment failed.')
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    const v = this.createForm.getRawValue();
    this.crmApi
      .createManualLead({
        fullName: v.fullName.trim(),
        phone: v.phone.trim(),
        email: v.email.trim() || undefined,
        courseId: v.courseId,
        assignedToUserId: v.assignedToUserId,
        remarks: v.remarks.trim() || undefined
      })
      .subscribe({
        next: () => {
          this.showAddModal.set(false);
          this.createForm.reset();
          this.toast.success('Manual lead added to CRM.');
          this.loadLeads();
          this.dataChanged.emit();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to create lead.')
      });
  }

  exportCsv(): void {
    this.crmApi.exportLeadsCsv(this.filters).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skillcure-leads.csv';
        a.click();
        URL.revokeObjectURL(url);
        this.toast.success('Lead report CSV exported.');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to export CSV.')
    });
  }
}
