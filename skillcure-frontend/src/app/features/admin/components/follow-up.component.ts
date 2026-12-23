import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmApiService } from '../../../core/services/crm-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { CounsellorOption, FollowUpItem } from '../../../shared/models/crm.models';
import { LeadDetailsComponent } from './lead-details.component';

type FollowUpBucket = 'TODAY' | 'OVERDUE' | 'UPCOMING' | 'COMPLETED' | 'ALL';

@Component({
  selector: 'app-follow-up',
  standalone: true,
  imports: [CommonModule, LeadDetailsComponent],
  template: `
    <section class="fu-card">
      <div class="fu-head">
        <div>
          <h3>Follow-up Schedule &amp; Reminders</h3>
          <p>Track today's callbacks, overdue follow-ups, and upcoming student touchpoints.</p>
        </div>
        <div class="fu-tabs">
          @for (b of buckets; track b.key) {
            <button type="button" [class.active]="bucket() === b.key" (click)="selectBucket(b.key)">
              {{ b.label }}
            </button>
          }
        </div>
      </div>

      @if (loading()) {
        <div class="empty-box">Loading follow-ups...</div>
      } @else if (items().length === 0) {
        <div class="empty-box">No follow-ups in this category.</div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Scheduled</th>
                <th>Student</th>
                <th>Course</th>
                <th>Counsellor</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (fu of items(); track fu.id) {
                <tr>
                  <td>
                    <strong>{{ fu.scheduledAt | date:'medium' }}</strong>
                  </td>
                  <td>
                    <button type="button" class="lead-link" (click)="activeLeadId.set(fu.leadId)">
                      {{ fu.leadName }}
                    </button>
                    <small>{{ fu.leadPhone }}</small>
                  </td>
                  <td>{{ fu.courseInterest || 'General' }}</td>
                  <td>{{ fu.staffName }}</td>
                  <td class="notes-col">{{ fu.notes || '—' }}</td>
                  <td>
                    <span class="fu-badge" [class.done]="fu.status === 'COMPLETED'" [class.overdue]="isOverdue(fu)">
                      {{ isOverdue(fu) ? 'OVERDUE' : fu.status }}
                    </span>
                  </td>
                  <td>
                    @if (fu.status === 'PENDING') {
                      <button type="button" class="mini-btn" (click)="complete(fu)">Complete</button>
                      <button type="button" class="mini-btn mini-btn--muted" (click)="cancel(fu)">Cancel</button>
                    } @else {
                      <button type="button" class="mini-btn" (click)="activeLeadId.set(fu.leadId)">Open Lead</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>

    <app-lead-details
      [leadId]="activeLeadId()"
      [counsellors]="counsellors"
      [canAssign]="canAssign"
      (closed)="activeLeadId.set(null)"
      (leadUpdated)="load()"
    />
  `,
  styles: [`
    .fu-card {
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 20px;
    }
    .fu-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }
    .fu-head h3 { margin: 0 0 3px; color: #0b1f3a; }
    .fu-head p { margin: 0; color: #64748b; font-size: 0.84rem; }
    .fu-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      background: #faf8f3;
      padding: 4px;
      border: 1px solid #e5e1d8;
      border-radius: 8px;
    }
    .fu-tabs button {
      border: none;
      background: transparent;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 700;
      color: #475569;
      cursor: pointer;
    }
    .fu-tabs button.active {
      background: #0b1f3a;
      color: #faf8f3;
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.74rem; text-transform: uppercase; color: #64748b; }
    .lead-link {
      display: block;
      background: none;
      border: none;
      padding: 0;
      font-weight: 700;
      color: #0b1f3a;
      cursor: pointer;
      text-align: left;
    }
    .lead-link:hover { text-decoration: underline; }
    td small { color: #64748b; font-size: 0.76rem; }
    .notes-col { max-width: 260px; white-space: normal; color: #334155; }
    .fu-badge {
      padding: 3px 8px;
      border-radius: 5px;
      font-size: 0.72rem;
      font-weight: 700;
      background: #fef3c7;
      color: #92400e;
    }
    .fu-badge.overdue { background: #fee2e2; color: #991b1b; }
    .fu-badge.done { background: #dcfce7; color: #166534; }
    .mini-btn {
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px solid #0b1f3a;
      background: #0b1f3a;
      color: #fff;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      margin-right: 4px;
    }
    .mini-btn--muted {
      background: #fff;
      color: #475569;
      border-color: #cbd5e1;
    }
    .empty-box { padding: 36px; text-align: center; color: #64748b; }
  `]
})
export class FollowUpComponent implements OnInit {
  private readonly crmApi = inject(CrmApiService);
  private readonly toast = inject(ToastService);

  @Input() counsellors: CounsellorOption[] = [];
  @Input() canAssign = false;
  @Output() updated = new EventEmitter<void>();

  readonly buckets: Array<{ key: FollowUpBucket; label: string }> = [
    { key: 'TODAY', label: 'Today' },
    { key: 'OVERDUE', label: 'Overdue' },
    { key: 'UPCOMING', label: 'Upcoming' },
    { key: 'COMPLETED', label: 'Completed' },
    { key: 'ALL', label: 'All' }
  ];

  readonly bucket = signal<FollowUpBucket>('TODAY');
  readonly loading = signal(false);
  readonly items = signal<FollowUpItem[]>([]);
  readonly activeLeadId = signal<number | null>(null);

  ngOnInit(): void {
    this.load();
  }

  selectBucket(b: FollowUpBucket): void {
    this.bucket.set(b);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.crmApi.listFollowUps(this.bucket()).subscribe({
      next: (res) => {
        this.items.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'Failed to load follow-ups.');
      }
    });
  }

  isOverdue(fu: FollowUpItem): boolean {
    return fu.status === 'PENDING' && new Date(fu.scheduledAt).getTime() < Date.now();
  }

  complete(fu: FollowUpItem): void {
    this.crmApi.updateFollowUp(fu.id, { status: 'COMPLETED' }).subscribe({
      next: () => {
        this.toast.success('Follow-up marked completed.');
        this.load();
        this.updated.emit();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to complete follow-up.')
    });
  }

  cancel(fu: FollowUpItem): void {
    this.crmApi.updateFollowUp(fu.id, { status: 'CANCELLED' }).subscribe({
      next: () => {
        this.toast.info('Follow-up cancelled.');
        this.load();
        this.updated.emit();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to cancel follow-up.')
    });
  }
}
