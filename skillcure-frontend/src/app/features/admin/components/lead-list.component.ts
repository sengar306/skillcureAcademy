import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { of, switchMap } from 'rxjs';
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
            <option value="">All Sources</option>
            <option value="WEBSITE">Website Enquiries</option>
            <option value="STUDENT_PORTAL">Student Course Interest</option>
            <option value="FACEBOOK">Facebook Ads</option>
            <option value="INSTAGRAM">Instagram Ads</option>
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
                    <th class="chk-col"><input type="checkbox" [checked]="allSelected()" (change)="toggleAll($event)" aria-label="Select all leads" /></th>
                  }
                  <th (click)="sortBy('fullName')" class="sortable">Student &amp; Contact</th>
                  <th (click)="sortBy('platform')" class="sortable">Course &amp; Source</th>
                  <th>Assigned To</th>
                  <th (click)="sortBy('status')" class="sortable">Status</th>
                  <th (click)="sortBy('nextFollowUpAt')" class="sortable">Follow-up &amp; Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (l of pageData().items; track l.id) {
                  <tr>
                    @if (canAssign) {
                      <td class="chk-cell"><input type="checkbox" [checked]="selectedIds().has(l.id)" (change)="toggleOne(l.id)" [attr.aria-label]="'Select ' + l.fullName" /></td>
                    }
                    <td>
                      <div class="student-cell">
                        <div class="stu-top">
                          <button type="button" class="name-link" (click)="openLead(l.id)">{{ l.fullName }}</button>
                          <span class="id-chip">#{{ l.id }}</span>
                        </div>
                        <div class="stu-sub mono">{{ l.phone }}</div>
                        @if (l.email) {
                          <div class="stu-email">{{ l.email }}</div>
                        }
                        @if (l.metaLeadId) {
                          <small class="meta-id">Meta: {{ l.metaLeadId }}</small>
                        }
                      </div>
                    </td>
                    <td>
                      <div class="course-cell">
                        <strong>{{ l.courseInterest || 'General Counselling' }}</strong>
                        <div class="src-row">
                          <span class="plat-pill" [attr.data-platform]="l.platform">{{ l.platform }}</span>
                          @if (l.campaignName || l.campaignId) {
                            <small class="camp-txt">{{ l.campaignName || l.campaignId }}</small>
                          }
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="staff-chip">{{ l.assignedToName || 'Unassigned' }}</span>
                    </td>
                    <td>
                      <select [ngModel]="l.status" (ngModelChange)="quickStatus(l, $event)" class="status-sel" [attr.data-status]="l.status">
                        @for (st of statusOptions; track st.value) {
                          <option [value]="st.value">{{ st.label }}</option>
                        }
                      </select>
                    </td>
                    <td>
                      <div class="date-cell">
                        @if (l.nextFollowUpAt) {
                          <span class="fu-pill">{{ l.nextFollowUpAt | date:'short' }}</span>
                        } @else {
                          <span class="fu-empty">No follow-up</span>
                        }
                        <small class="meta-id">Added {{ l.createdAt | date:'mediumDate' }}</small>
                      </div>
                    </td>
                    <td>
                      <div class="row-actions">
                        <a [href]="'tel:' + l.phone" class="btn-call" (click)="openLead(l.id)">Call</a>
                        <button type="button" class="btn-mini" (click)="openLead(l.id)">Timeline</button>
                      </div>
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

    @if (statusPrompt(); as sp) {
      <div class="modal-backdrop" (click)="cancelStatusModal()"></div>
      <div class="modal-box" role="dialog" aria-label="Update Status, Remark & Next Follow-up">
        <div class="modal-head">
          <div>
            <h3>Update Status &amp; Next Follow-up</h3>
            <small class="modal-sub">{{ sp.lead.fullName }} · {{ sp.lead.phone }}</small>
          </div>
          <button type="button" (click)="cancelStatusModal()">✕</button>
        </div>
        <form [formGroup]="statusForm" (ngSubmit)="submitStatusModal()" class="modal-form">
          <label>
            <span>Lead Status</span>
            <select formControlName="status">
              @for (st of statusOptions; track st.value) {
                <option [value]="st.value">{{ st.label }}</option>
              }
            </select>
          </label>
          <label>
            <span>Remark / Call Summary *</span>
            <textarea
              rows="3"
              formControlName="remark"
              placeholder="Enter why status changed, student feedback, fee/batch discussion..."
            ></textarea>
          </label>
          <label>
            <span>Schedule Next Follow-up (Optional)</span>
            <input type="datetime-local" formControlName="nextFollowUpAt" />
            <div class="quick-fu-chips">
              <button type="button" (click)="presetFollowUp(2)">+2 Hours</button>
              <button type="button" (click)="presetTomorrow()">Tomorrow 11 AM</button>
              <button type="button" (click)="presetFollowUp(72)">In 3 Days</button>
            </div>
          </label>
          @if (statusForm.controls.nextFollowUpAt.value) {
            <label>
              <span>Follow-up Note</span>
              <input
                type="text"
                formControlName="followUpNotes"
                placeholder="e.g., Call back with scholarship & batch details"
              />
            </label>
          }
          <div class="modal-foot">
            <button type="button" class="btn-outline" (click)="cancelStatusModal()">Cancel</button>
            <button type="submit" class="btn-gold" [disabled]="savingStatus() || statusForm.invalid">
              {{ savingStatus() ? 'Saving...' : 'Save Status, Remark &amp; Follow-up' }}
            </button>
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
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 16px 18px;
    }
    .toolbar-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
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
      padding: 8px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      background: #f8fafc;
      font-family: inherit;
      font-size: 0.86rem;
      color: #0f172a;
    }
    .search-box input:focus { outline: none; border-color: #025ce0; background: #fff; }
    .toolbar-actions { display: flex; gap: 8px; }
    .filters-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .filters-row select, .filters-row input {
      padding: 7px 10px;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      font-family: inherit;
      font-size: 0.8rem;
      background: #f8fafc;
      color: #1e293b;
    }
    .link-reset {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 7px 12px;
      color: #475569;
      font-weight: 600;
      font-size: 0.79rem;
      cursor: pointer;
    }
    .link-reset:hover { background: #e2e8f0; color: #0f172a; }
    .bulk-bar {
      margin-top: 12px;
      padding: 10px 14px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 0.83rem;
      color: #1e3a8a;
    }
    .bulk-bar select {
      padding: 6px 10px;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      background: #fff;
      font-size: 0.81rem;
    }
    .btn-navy, .btn-gold, .btn-outline, .btn-mini {
      padding: 8px 14px;
      border-radius: 9px;
      font-family: inherit;
      font-size: 0.81rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .btn-navy { background: #0f172a; color: #fff; border: 1px solid #0f172a; }
    .btn-navy:hover { background: #1e293b; }
    .btn-gold { background: linear-gradient(135deg, #04377f, #025ce0); color: #fff; border: none; }
    .btn-gold:hover { filter: brightness(1.06); }
    .btn-outline { background: #fff; color: #334155; border: 1px solid #e2e8f0; }
    .btn-outline:hover { background: #f8fafc; }
    .btn-mini {
      padding: 6px 11px;
      background: #eff6ff;
      color: #025ce0;
      border: 1px solid #dbeafe;
      border-radius: 8px;
      font-size: 0.77rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .btn-mini:hover { background: #dbeafe; }
    .row-actions { display: flex; gap: 6px; align-items: center; }
    .btn-call {
      display: inline-flex;
      align-items: center;
      padding: 6px 12px;
      border-radius: 8px;
      background: #059669;
      color: #fff;
      font-size: 0.77rem;
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn-call:hover { background: #047857; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.81rem; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    th { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; font-weight: 700; white-space: nowrap; }
    th.sortable { cursor: pointer; }
    th.sortable:hover { color: #025ce0; }
    .chk-col, .chk-cell { width: 28px; }
    .mono { font-variant-numeric: tabular-nums; }
    .student-cell, .course-cell, .date-cell { display: grid; gap: 2px; }
    .stu-top { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .name-link {
      background: none;
      border: none;
      padding: 0;
      color: #0f172a;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
      text-align: left;
    }
    .name-link:hover { color: #025ce0; text-decoration: underline; }
    .id-chip {
      font-size: 0.67rem;
      font-weight: 700;
      color: #64748b;
      background: #f1f5f9;
      padding: 1px 5px;
      border-radius: 5px;
    }
    .stu-sub { font-size: 0.75rem; color: #334155; font-weight: 500; }
    .stu-email { font-size: 0.73rem; color: #64748b; max-width: 205px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta-id { display: block; color: #94a3b8; font-size: 0.69rem; }
    .course-cell strong { font-size: 0.81rem; color: #0f172a; font-weight: 600; max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .src-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .camp-txt { font-size: 0.7rem; color: #64748b; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .staff-chip {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 7px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 0.74rem;
      font-weight: 600;
      color: #334155;
      white-space: nowrap;
    }
    .fu-pill {
      display: inline-block;
      width: fit-content;
      padding: 2px 7px;
      border-radius: 6px;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 0.72rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .fu-empty { font-size: 0.74rem; color: #94a3b8; }
    .plat-pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 6px;
      font-size: 0.68rem;
      font-weight: 700;
      background: #f1f5f9;
      color: #334155;
    }
    .plat-pill[data-platform='FACEBOOK'] { background: #e0f2fe; color: #0369a1; }
    .plat-pill[data-platform='INSTAGRAM'] { background: #fce7f3; color: #be185d; }
    .plat-pill[data-platform='STUDENT_PORTAL'] { background: #ede9fe; color: #6d28d9; }
    .plat-pill[data-platform='WEBSITE'] { background: #dcfce7; color: #15803d; }
    .status-sel {
      padding: 5px 7px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 0.76rem;
      font-weight: 600;
      background: #fff;
      color: #0f172a;
      max-width: 132px;
    }
    .modal-sub { display: block; color: #64748b; font-size: 0.76rem; margin-top: 2px; }
    .quick-fu-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
    .quick-fu-chips button {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid #dbeafe;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 0.72rem;
      font-weight: 600;
      cursor: pointer;
    }
    .quick-fu-chips button:hover { background: #dbeafe; }
    .pager {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      font-size: 0.81rem;
      color: #64748b;
    }
    .pager-btns { display: flex; gap: 10px; align-items: center; }
    .pager-btns button {
      padding: 6px 12px;
      border: 1px solid #e2e8f0;
      background: #fff;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }
    .pager-btns button:disabled { opacity: 0.45; cursor: not-allowed; }
    .empty-box { padding: 36px; text-align: center; color: #64748b; font-size: 0.9rem; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(3px); z-index: 980; }
    .modal-box {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(460px, 92vw);
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 20px;
      z-index: 990;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
    }
    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .modal-head h3 { margin: 0; color: #0f172a; }
    .modal-head button { background: #f1f5f9; border: none; border-radius: 999px; width: 30px; height: 30px; font-size: 0.95rem; cursor: pointer; }
    .modal-form { display: grid; gap: 10px; }
    .modal-form label { display: grid; gap: 4px; font-size: 0.8rem; font-weight: 600; color: #334155; }
    .modal-form input, .modal-form select, .modal-form textarea {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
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
  readonly savingStatus = signal(false);
  readonly statusPrompt = signal<{ lead: CrmLead; prevStatus: string } | null>(null);

  readonly statusForm = this.fb.nonNullable.group({
    status: ['', Validators.required],
    remark: ['', Validators.required],
    nextFollowUpAt: [''],
    followUpNotes: ['']
  });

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
    const prevStatus = lead.status;
    lead.status = nextStatus;
    this.statusPrompt.set({ lead, prevStatus });
    this.statusForm.reset({
      status: nextStatus,
      remark: lead.remarks ?? '',
      nextFollowUpAt: '',
      followUpNotes: ''
    });
  }

  cancelStatusModal(): void {
    const sp = this.statusPrompt();
    if (sp) {
      sp.lead.status = sp.prevStatus;
    }
    this.statusPrompt.set(null);
  }

  presetFollowUp(hoursFromNow: number): void {
    const dt = new Date(Date.now() + hoursFromNow * 3600 * 1000);
    this.statusForm.controls.nextFollowUpAt.setValue(this.toLocalDatetimeInput(dt));
  }

  presetTomorrow(): void {
    const dt = new Date();
    dt.setDate(dt.getDate() + 1);
    dt.setHours(11, 0, 0, 0);
    this.statusForm.controls.nextFollowUpAt.setValue(this.toLocalDatetimeInput(dt));
  }

  private toLocalDatetimeInput(dt: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }

  submitStatusModal(): void {
    const sp = this.statusPrompt();
    if (!sp || this.statusForm.invalid) return;
    const raw = this.statusForm.getRawValue();
    const remark = raw.remark.trim();
    const fuNote = raw.followUpNotes.trim() || remark;

    this.savingStatus.set(true);
    this.crmApi
      .updateLead(sp.lead.id, { status: raw.status, remarks: remark })
      .pipe(
        switchMap(() =>
          raw.nextFollowUpAt
            ? this.crmApi.scheduleFollowUp(sp.lead.id, {
                scheduledAt: new Date(raw.nextFollowUpAt).toISOString(),
                notes: fuNote
              })
            : of(null)
        )
      )
      .subscribe({
        next: () => {
          this.savingStatus.set(false);
          this.statusPrompt.set(null);
          this.toast.success(
            raw.nextFollowUpAt
              ? `Status, remark & follow-up saved for ${sp.lead.fullName}.`
              : `Status & remark saved for ${sp.lead.fullName}.`
          );
          this.loadLeads();
          this.dataChanged.emit();
        },
        error: (err) => {
          this.savingStatus.set(false);
          sp.lead.status = sp.prevStatus;
          this.toast.error(err?.error?.message || 'Failed to update status and remark.');
        }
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
