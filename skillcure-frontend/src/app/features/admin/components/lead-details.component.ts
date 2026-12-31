import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmApiService } from '../../../core/services/crm-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import {
  CounsellorOption,
  CrmLead,
  LEAD_STATUS_OPTIONS,
  LeadDetailResponse
} from '../../../shared/models/crm.models';
import { AdminCourseItem } from '../../../shared/models/auth.models';

@Component({
  selector: 'app-lead-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    @if (leadId) {
      <div class="drawer-backdrop" (click)="closed.emit()"></div>
      <aside class="detail-drawer" role="dialog" aria-label="Lead profile details">
        <div class="drawer-head">
          <div>
            <span class="eyebrow">Lead #{{ leadId }}</span>
            <h2>{{ detail()?.lead?.fullName || 'Loading Lead...' }}</h2>
          </div>
          <button type="button" class="close-btn" (click)="closed.emit()" aria-label="Close">✕</button>
        </div>

        @if (loading()) {
          <div class="drawer-loading">Loading lead profile and activity timeline...</div>
        } @else {
          @if (detail(); as d) {
          <div class="drawer-body">
            <!-- Quick Contact Actions -->
            <div class="quick-actions">
              <a [href]="'tel:' + d.lead.phone" class="action-btn action-btn--green">
                Call {{ d.lead.phone }}
              </a>
              <a
                [href]="whatsappLink(d.lead)"
                target="_blank"
                rel="noopener noreferrer"
                class="action-btn action-btn--navy"
              >
                WhatsApp Student
              </a>
            </div>

            <!-- Super Admin Call Log, Remark & Follow-up Quick Action -->
            <section class="card-block call-card">
              <div class="card-head-row">
                <h3>Log Call, Remark &amp; Next Follow-up</h3>
                @if (d.lead.lastContactedAt) {
                  <span class="pill-info">Last call: {{ d.lead.lastContactedAt | date:'short' }}</span>
                }
              </div>
              <form [formGroup]="callForm" (ngSubmit)="submitCallLog()" class="call-form">
                <div class="outcome-chips">
                  @for (opt of callOutcomes; track opt) {
                    <button
                      type="button"
                      class="chip-btn"
                      [class.active]="callForm.controls.outcome.value === opt"
                      (click)="callForm.controls.outcome.setValue(opt)"
                    >
                      {{ opt }}
                    </button>
                  }
                </div>
                <div class="edit-grid">
                  <label>
                    <span>Update Lead Status (optional)</span>
                    <select formControlName="status">
                      <option value="">Keep current ({{ d.lead.status }})</option>
                      @for (opt of statusOptions; track opt.value) {
                        <option [value]="opt.value">{{ opt.label }}</option>
                      }
                    </select>
                  </label>
                  <label>
                    <span>Schedule Next Follow-up (optional)</span>
                    <input type="datetime-local" formControlName="nextFollowUpAt" />
                  </label>
                </div>
                <label class="full-label">
                  <span>Call Remark / Summary</span>
                  <textarea
                    rows="2"
                    formControlName="remark"
                    placeholder="Record what the student said, fee discussion, batch preference..."
                  ></textarea>
                </label>
                <div class="form-actions">
                  <button type="submit" class="btn-primary" [disabled]="loggingCall()">
                    {{ loggingCall() ? 'Saving...' : 'Save Call, Remark &amp; Timeline →' }}
                  </button>
                </div>
              </form>
            </section>

            <!-- Attribution & Meta Summary -->
            <section class="card-block">
              <h3>Source &amp; Campaign Attribution</h3>
              <div class="meta-grid">
                <div><span>Platform</span><strong>{{ d.lead.platform }}</strong></div>
                <div><span>Source</span><strong>{{ d.lead.sourceName || d.lead.sourceCode || '—' }}</strong></div>
                <div><span>Meta Lead ID</span><strong>{{ d.lead.metaLeadId || 'Website / Manual' }}</strong></div>
                <div><span>Campaign</span><strong>{{ d.lead.campaignName || d.lead.campaignId || '—' }}</strong></div>
                <div><span>Ad Set / Ad ID</span><strong>{{ d.lead.adSetId || '—' }} / {{ d.lead.adId || '—' }}</strong></div>
                <div><span>Page / Form ID</span><strong>{{ d.lead.pageId || '—' }} / {{ d.lead.formId || '—' }}</strong></div>
              </div>
            </section>

            <!-- Lead Edit Form -->
            <section class="card-block">
              <h3>Lead Profile &amp; Status</h3>
              <form [formGroup]="editForm" (ngSubmit)="saveLead()" class="edit-grid">
                <label>
                  <span>Full Name</span>
                  <input type="text" formControlName="fullName" />
                </label>
                <label>
                  <span>Phone</span>
                  <input type="text" formControlName="phone" />
                </label>
                <label>
                  <span>Email</span>
                  <input type="email" formControlName="email" />
                </label>
                <label>
                  <span>Course Interested</span>
                  <select formControlName="courseId">
                    <option [ngValue]="null">{{ d.lead.courseInterest || 'Select Course' }}</option>
                    @for (c of courses(); track c.id) {
                      <option [ngValue]="c.id">{{ c.title }}</option>
                    }
                  </select>
                </label>
                <label>
                  <span>Lead Status</span>
                  <select formControlName="status">
                    @for (opt of statusOptions; track opt.value) {
                      <option [value]="opt.value">{{ opt.label }}</option>
                    }
                  </select>
                </label>
                @if (canAssign) {
                  <label>
                    <span>Assigned Counsellor</span>
                    <select formControlName="assignedToUserId">
                      <option [ngValue]="null">Unassigned</option>
                      @for (c of counsellors; track c.id) {
                        <option [ngValue]="c.id">{{ c.fullName }} ({{ c.role }})</option>
                      }
                    </select>
                  </label>
                } @else {
                  <label>
                    <span>Assigned Counsellor</span>
                    <input type="text" [value]="d.lead.assignedToName || 'Unassigned'" disabled />
                  </label>
                }
                <label class="full-span">
                  <span>Summary Remarks</span>
                  <textarea rows="2" formControlName="remarks" placeholder="Key counselling summary..."></textarea>
                </label>
                <div class="full-span form-actions">
                  <button type="submit" class="btn-primary" [disabled]="saving()">
                    {{ saving() ? 'Saving...' : 'Save Changes' }}
                  </button>
                </div>
              </form>
            </section>

            <!-- Schedule Follow-up -->
            <section class="card-block">
              <h3>Schedule Follow-up</h3>
              <form [formGroup]="followUpForm" (ngSubmit)="addFollowUp()" class="followup-form">
                <div class="fu-row">
                  <label>
                    <span>Date &amp; Time</span>
                    <input type="datetime-local" formControlName="scheduledAt" />
                  </label>
                  <label>
                    <span>Follow-up Notes</span>
                    <input type="text" formControlName="notes" placeholder="e.g., Share Data Analytics brochure & fee plan" />
                  </label>
                </div>
                <button type="submit" class="btn-gold">Schedule Follow-up</button>
              </form>

              @if (d.followUps.length > 0) {
                <div class="list-stack">
                  @for (fu of d.followUps; track fu.id) {
                    <div class="list-item">
                      <div>
                        <strong>{{ fu.scheduledAt | date:'medium' }}</strong>
                        <span class="status-tag" [class.done]="fu.status === 'COMPLETED'">{{ fu.status }}</span>
                        @if (fu.notes) {
                          <p>{{ fu.notes }}</p>
                        }
                        <small>Assigned to {{ fu.staffName }}</small>
                      </div>
                      @if (fu.status === 'PENDING') {
                        <button type="button" class="mini-btn" (click)="markFollowUpDone(fu.id)">Mark Done</button>
                      }
                    </div>
                  }
                </div>
              }
            </section>

            <!-- Internal Notes -->
            <section class="card-block">
              <h3>Internal Notes</h3>
              <form [formGroup]="noteForm" (ngSubmit)="addNote()" class="note-form">
                <textarea rows="2" formControlName="note" placeholder="Add call outcome or internal note..."></textarea>
                <button type="submit" class="btn-outline">Add Note</button>
              </form>

              @if (d.notes.length === 0) {
                <p class="empty-muted">No internal notes recorded yet.</p>
              } @else {
                <div class="list-stack">
                  @for (n of d.notes; track n.id) {
                    <div class="list-item">
                      <div>
                        <strong>{{ n.staffName }}</strong>
                        <small> • {{ n.createdAt | date:'short' }}</small>
                        <p>{{ n.note }}</p>
                      </div>
                    </div>
                  }
                </div>
              }
            </section>

            <!-- Unified Call, Remark & Follow-up Timeline -->
            <section class="card-block">
              <div class="card-head-row">
                <h3>Call, Remark &amp; Follow-up Timeline</h3>
                <div class="tl-filters">
                  <button type="button" [class.active]="timelineFilter() === 'ALL'" (click)="timelineFilter.set('ALL')">All</button>
                  <button type="button" [class.active]="timelineFilter() === 'CALL'" (click)="timelineFilter.set('CALL')">Calls</button>
                  <button type="button" [class.active]="timelineFilter() === 'REMARK'" (click)="timelineFilter.set('REMARK')">Remarks</button>
                  <button type="button" [class.active]="timelineFilter() === 'FOLLOWUP'" (click)="timelineFilter.set('FOLLOWUP')">Follow-ups</button>
                </div>
              </div>
              @if (filteredTimeline(d).length === 0) {
                <p class="empty-muted">No activity recorded for this filter yet.</p>
              } @else {
                <ul class="timeline">
                  @for (ev of filteredTimeline(d); track ev.key) {
                    <li>
                      <span class="tl-badge" [attr.data-kind]="ev.kind">{{ ev.badge }}</span>
                      <div class="tl-body">
                        <div class="tl-top">
                          <strong>{{ ev.title }}</strong>
                          <span class="tl-who">{{ ev.actor }} • {{ ev.at | date:'short' }}</span>
                        </div>
                        @if (ev.details) {
                          <p>{{ ev.details }}</p>
                        }
                      </div>
                    </li>
                  }
                </ul>
              }
            </section>
          </div>
          }
        }
      </aside>
    }
  `,
  styles: [`
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(11, 31, 58, 0.45);
      z-index: 1000;
    }
    .detail-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(650px, 100vw);
      background: #f8fafc;
      border-left: 1px solid #e2e8f0;
      z-index: 1010;
      display: flex;
      flex-direction: column;
      box-shadow: -12px 0 36px rgba(15, 23, 42, 0.22);
    }
    .drawer-head {
      background: linear-gradient(135deg, #0f172a, #1e3a8a);
      color: #ffffff;
      padding: 18px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #2563eb;
    }
    .eyebrow {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #93c5fd;
      font-weight: 700;
    }
    .drawer-head h2 {
      margin: 2px 0 0;
      font-size: 1.25rem;
      color: #fff;
    }
    .close-btn {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      width: 34px;
      height: 34px;
      cursor: pointer;
      font-size: 1rem;
    }
    .drawer-loading {
      padding: 40px;
      text-align: center;
      color: #475569;
    }
    .drawer-body {
      padding: 18px 22px 36px;
      overflow-y: auto;
      display: grid;
      gap: 16px;
    }
    .quick-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 14px;
      border-radius: 7px;
      font-size: 0.85rem;
      font-weight: 700;
      text-decoration: none;
    }
    .action-btn--navy {
      background: #0b1f3a;
      color: #fff;
    }
    .action-btn--green {
      background: #15803d;
      color: #fff;
    }
    .card-block {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
    }
    .call-card { border-color: #bfdbfe; background: #fbfdff; }
    .card-head-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .card-head-row h3 { margin: 0; border-bottom: none; padding-bottom: 0; }
    .card-block h3 {
      margin: 0 0 12px;
      font-size: 0.96rem;
      color: #0f172a;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 8px;
    }
    .pill-info {
      font-size: 0.73rem;
      font-weight: 700;
      color: #1d4ed8;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      padding: 3px 8px;
      border-radius: 999px;
    }
    .call-form { display: grid; gap: 10px; }
    .outcome-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip-btn {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: #334155;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
    }
    .chip-btn.active {
      background: #1d4ed8;
      border-color: #1d4ed8;
      color: #fff;
    }
    .full-label { display: grid; gap: 4px; font-size: 0.78rem; font-weight: 700; color: #334155; }
    .full-label textarea {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.85rem;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      font-size: 0.82rem;
    }
    .meta-grid span {
      display: block;
      color: #64748b;
      font-size: 0.74rem;
    }
    .meta-grid strong {
      color: #0f172a;
      word-break: break-all;
    }
    .edit-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .edit-grid label, .followup-form label {
      display: grid;
      gap: 4px;
      font-size: 0.78rem;
      font-weight: 700;
      color: #334155;
    }
    .edit-grid input, .edit-grid select, .edit-grid textarea,
    .followup-form input, .note-form textarea {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.85rem;
    }
    .full-span { grid-column: 1 / -1; }
    .form-actions { display: flex; justify-content: flex-end; }
    .btn-primary, .btn-gold, .btn-outline {
      padding: 8px 14px;
      border-radius: 7px;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      font-family: inherit;
    }
    .btn-primary {
      background: #1d4ed8;
      color: #fff;
      border: 1px solid #1d4ed8;
    }
    .btn-gold {
      background: #0f172a;
      color: #fff;
      border: 1px solid #0f172a;
    }
    .btn-outline {
      background: #fff;
      color: #0b1f3a;
      border: 1px solid #cbd5e1;
    }
    .followup-form {
      display: grid;
      gap: 10px;
      margin-bottom: 12px;
    }
    .fu-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .note-form {
      display: grid;
      gap: 8px;
      justify-items: start;
      margin-bottom: 12px;
    }
    .note-form textarea { width: 100%; }
    .list-stack {
      display: grid;
      gap: 8px;
    }
    .list-item {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 9px 11px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      font-size: 0.82rem;
    }
    .list-item p { margin: 4px 0; color: #1e293b; }
    .list-item small { color: #64748b; }
    .status-tag {
      display: inline-block;
      margin-left: 6px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.68rem;
      font-weight: 700;
      background: #fef3c7;
      color: #92400e;
    }
    .status-tag.done {
      background: #dcfce7;
      color: #166534;
    }
    .mini-btn {
      padding: 4px 9px;
      border-radius: 5px;
      border: 1px solid #cbd5e1;
      background: #fff;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .tl-filters { display: flex; gap: 4px; flex-wrap: wrap; }
    .tl-filters button {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      font-size: 0.72rem;
      font-weight: 700;
      color: #475569;
      cursor: pointer;
    }
    .tl-filters button.active { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
    .timeline {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 10px;
    }
    .timeline li {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 0.81rem;
      padding: 9px 10px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }
    .tl-badge {
      padding: 2px 7px;
      border-radius: 5px;
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      flex-shrink: 0;
      background: #e2e8f0;
      color: #334155;
      margin-top: 2px;
    }
    .tl-badge[data-kind='CALL'] { background: #dcfce7; color: #166534; }
    .tl-badge[data-kind='REMARK'] { background: #dbeafe; color: #1d4ed8; }
    .tl-badge[data-kind='FOLLOWUP'] { background: #fef3c7; color: #92400e; }
    .tl-body { flex: 1; min-width: 0; }
    .tl-top { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; align-items: baseline; }
    .tl-who { color: #64748b; font-size: 0.74rem; }
    .timeline p { margin: 4px 0 0; color: #1e293b; white-space: pre-wrap; }
    .empty-muted { color: #64748b; font-size: 0.82rem; margin: 0; }
    @media (max-width: 640px) {
      .meta-grid, .edit-grid, .fu-row { grid-template-columns: 1fr; }
    }
  `]
})
export class LeadDetailsComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly crmApi = inject(CrmApiService);
  private readonly portalApi = inject(PortalApiService);
  private readonly toast = inject(ToastService);

  @Input() leadId: number | null = null;
  @Input() counsellors: CounsellorOption[] = [];
  @Input() canAssign = false;
  @Output() closed = new EventEmitter<void>();
  @Output() leadUpdated = new EventEmitter<CrmLead>();

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loggingCall = signal(false);
  readonly timelineFilter = signal<'ALL' | 'CALL' | 'REMARK' | 'FOLLOWUP'>('ALL');
  readonly detail = signal<LeadDetailResponse | null>(null);
  readonly courses = signal<AdminCourseItem[]>([]);
  readonly statusOptions = LEAD_STATUS_OPTIONS;
  readonly callOutcomes = ['Connected', 'Interested', 'Busy / No Answer', 'Callback Requested', 'Switched Off'];

  readonly callForm = this.fb.nonNullable.group({
    outcome: ['Connected', Validators.required],
    status: [''],
    nextFollowUpAt: [''],
    remark: ['']
  });

  readonly editForm = this.fb.group({
    fullName: ['', Validators.required],
    phone: ['', Validators.required],
    email: [''],
    courseId: [null as number | null],
    status: ['NEW', Validators.required],
    assignedToUserId: [null as number | null],
    remarks: ['']
  });

  readonly noteForm = this.fb.nonNullable.group({
    note: ['', Validators.required]
  });

  readonly followUpForm = this.fb.nonNullable.group({
    scheduledAt: ['', Validators.required],
    notes: ['']
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['leadId'] && this.leadId) {
      if (this.courses().length === 0) {
        this.portalApi.getCourses().subscribe({ next: (c) => this.courses.set(c), error: () => {} });
      }
      this.loadDetail(this.leadId);
    }
  }

  loadDetail(id: number): void {
    this.loading.set(true);
    this.crmApi.getLeadDetails(id).subscribe({
      next: (res) => {
        this.detail.set(res);
        this.editForm.patchValue({
          fullName: res.lead.fullName,
          phone: res.lead.phone,
          email: res.lead.email ?? '',
          courseId: res.lead.courseId,
          status: res.lead.status,
          assignedToUserId: res.lead.assignedToUserId,
          remarks: res.lead.remarks ?? ''
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Unable to load lead details.');
      }
    });
  }

  saveLead(): void {
    if (!this.leadId || this.editForm.invalid) return;
    const raw = this.editForm.getRawValue();
    this.saving.set(true);
    this.crmApi
      .updateLead(this.leadId, {
        fullName: raw.fullName ?? undefined,
        phone: raw.phone ?? undefined,
        email: raw.email ?? undefined,
        courseId: raw.courseId,
        status: raw.status ?? undefined,
        remarks: raw.remarks ?? undefined,
        assignedToUserId: this.canAssign ? raw.assignedToUserId : undefined,
        clearAssignee: this.canAssign && raw.assignedToUserId === null
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.toast.success('Lead profile updated.');
          this.leadUpdated.emit(updated);
          this.loadDetail(this.leadId!);
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(err?.error?.message || 'Failed to update lead.');
        }
      });
  }

  addNote(): void {
    if (!this.leadId || this.noteForm.invalid) return;
    this.crmApi.addNote(this.leadId, this.noteForm.controls.note.value.trim()).subscribe({
      next: () => {
        this.noteForm.reset();
        this.toast.success('Internal note added.');
        this.loadDetail(this.leadId!);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to add note.')
    });
  }

  addFollowUp(): void {
    if (!this.leadId || this.followUpForm.invalid) return;
    const raw = this.followUpForm.getRawValue();
    const iso = new Date(raw.scheduledAt).toISOString();
    this.crmApi.scheduleFollowUp(this.leadId, { scheduledAt: iso, notes: raw.notes }).subscribe({
      next: () => {
        this.followUpForm.reset();
        this.toast.success('Follow-up scheduled.');
        this.loadDetail(this.leadId!);
        const cur = this.detail()?.lead;
        if (cur) this.leadUpdated.emit(cur);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to schedule follow-up.')
    });
  }

  markFollowUpDone(followUpId: number): void {
    if (!this.leadId) return;
    this.crmApi.updateFollowUp(followUpId, { status: 'COMPLETED' }).subscribe({
      next: () => {
        this.toast.success('Follow-up marked completed.');
        this.loadDetail(this.leadId!);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update follow-up.')
    });
  }

  submitCallLog(): void {
    if (!this.leadId || this.callForm.invalid) return;
    const raw = this.callForm.getRawValue();
    this.loggingCall.set(true);
    this.crmApi
      .logCall(this.leadId, {
        outcome: raw.outcome,
        status: raw.status || undefined,
        remark: raw.remark.trim() || undefined,
        nextFollowUpAt: raw.nextFollowUpAt ? new Date(raw.nextFollowUpAt).toISOString() : undefined,
        followUpNotes: raw.remark.trim() || undefined
      })
      .subscribe({
        next: (updated) => {
          this.loggingCall.set(false);
          this.callForm.patchValue({ remark: '', status: '', nextFollowUpAt: '' });
          this.detail.set(updated);
          this.editForm.patchValue({
            status: updated.lead.status,
            remarks: updated.lead.remarks ?? ''
          });
          this.toast.success('Call outcome & timeline updated.');
          this.leadUpdated.emit(updated.lead);
        },
        error: (err) => {
          this.loggingCall.set(false);
          this.toast.error(err?.error?.message || 'Failed to log call.');
        }
      });
  }

  filteredTimeline(d: LeadDetailResponse): Array<{
    key: string;
    kind: 'CALL' | 'REMARK' | 'FOLLOWUP' | 'AUDIT';
    badge: string;
    title: string;
    actor: string;
    details: string;
    at: string;
  }> {
    const items: Array<{
      key: string;
      kind: 'CALL' | 'REMARK' | 'FOLLOWUP' | 'AUDIT';
      badge: string;
      title: string;
      actor: string;
      details: string;
      at: string;
    }> = [];

    for (const a of d.auditLogs) {
      const details = a.details || '';
      let kind: 'CALL' | 'REMARK' | 'FOLLOWUP' | 'AUDIT' = 'AUDIT';
      let badge = 'EVENT';
      let title = a.action.replace(/_/g, ' ');
      if (a.action === 'CALL_LOGGED') {
        kind = 'CALL';
        badge = 'CALL';
        title = 'Phone Call Logged';
      } else if (details.includes('Remark updated') || details.includes('Status updated') || details.includes('status:')) {
        kind = 'REMARK';
        badge = 'REMARK';
        title = 'Remark / Status Updated';
      } else if (a.action.startsWith('FOLLOW_UP_') || a.action.startsWith('FOLLOWUP_')) {
        kind = 'FOLLOWUP';
        badge = 'FOLLOW-UP';
        title = a.action === 'FOLLOW_UP_SCHEDULED' ? 'Follow-up Scheduled' : 'Follow-up Updated';
      }
      items.push({
        key: `audit-${a.id}`,
        kind,
        badge,
        title,
        actor: a.staffName,
        details,
        at: a.createdAt
      });
    }

    for (const n of d.notes) {
      if (n.note.startsWith('📞 Call (')) continue;
      items.push({
        key: `note-${n.id}`,
        kind: 'REMARK',
        badge: 'NOTE',
        title: 'Internal Note',
        actor: n.staffName,
        details: n.note,
        at: n.createdAt
      });
    }

    items.sort((x, y) => new Date(y.at).getTime() - new Date(x.at).getTime());
    const f = this.timelineFilter();
    return f === 'ALL' ? items : items.filter((i) => i.kind === f);
  }

  whatsappLink(lead: CrmLead): string {
    const digits = lead.phone.replace(/[^0-9]/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hi ${lead.fullName}, this is SkillCure Academy regarding your ${lead.courseInterest || 'course'} enquiry.`
    );
    return `https://wa.me/${normalized}?text=${msg}`;
  }
}
