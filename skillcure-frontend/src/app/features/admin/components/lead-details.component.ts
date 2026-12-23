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
              <a [href]="'tel:' + d.lead.phone" class="action-btn action-btn--navy">
                📞 Call {{ d.lead.phone }}
              </a>
              <a
                [href]="whatsappLink(d.lead)"
                target="_blank"
                rel="noopener noreferrer"
                class="action-btn action-btn--green"
              >
                💬 WhatsApp Student
              </a>
            </div>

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

            <!-- Audit Activity Timeline -->
            <section class="card-block">
              <h3>Activity &amp; Audit Timeline</h3>
              @if (d.auditLogs.length === 0) {
                <p class="empty-muted">No audit history yet.</p>
              } @else {
                <ul class="timeline">
                  @for (a of d.auditLogs; track a.id) {
                    <li>
                      <div class="tl-dot"></div>
                      <div>
                        <strong>{{ a.action }}</strong>
                        <span class="tl-who"> by {{ a.staffName }} • {{ a.createdAt | date:'short' }}</span>
                        @if (a.details) {
                          <p>{{ a.details }}</p>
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
      width: min(620px, 100vw);
      background: #faf8f3;
      border-left: 1px solid #e5e1d8;
      z-index: 1010;
      display: flex;
      flex-direction: column;
      box-shadow: -12px 0 36px rgba(11, 31, 58, 0.22);
    }
    .drawer-head {
      background: #0b1f3a;
      color: #faf8f3;
      padding: 18px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #c59b27;
    }
    .eyebrow {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #e6c66a;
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
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 16px;
    }
    .card-block h3 {
      margin: 0 0 12px;
      font-size: 0.96rem;
      color: #0b1f3a;
      border-bottom: 1px solid #f1ede4;
      padding-bottom: 8px;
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
      background: #0b1f3a;
      color: #fff;
      border: 1px solid #0b1f3a;
    }
    .btn-gold {
      background: #c59b27;
      color: #0b1f3a;
      border: 1px solid #b48a1e;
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
      background: #faf8f3;
      border: 1px solid #e5e1d8;
      border-radius: 7px;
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
    .timeline {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 10px;
    }
    .timeline li {
      display: flex;
      gap: 10px;
      font-size: 0.81rem;
    }
    .tl-dot {
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: #c59b27;
      margin-top: 5px;
      flex-shrink: 0;
    }
    .tl-who { color: #64748b; font-size: 0.76rem; }
    .timeline p { margin: 2px 0 0; color: #334155; }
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
  readonly detail = signal<LeadDetailResponse | null>(null);
  readonly courses = signal<AdminCourseItem[]>([]);
  readonly statusOptions = LEAD_STATUS_OPTIONS;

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

  whatsappLink(lead: CrmLead): string {
    const digits = lead.phone.replace(/[^0-9]/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hi ${lead.fullName}, this is SkillCure Academy regarding your ${lead.courseInterest || 'course'} enquiry.`
    );
    return `https://wa.me/${normalized}?text=${msg}`;
  }
}
