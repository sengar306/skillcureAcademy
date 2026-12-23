import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrmApiService } from '../../../core/services/crm-api.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { AssignmentRules, CounsellorOption } from '../../../shared/models/crm.models';

@Component({
  selector: 'app-lead-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="assign-grid">
      <section class="panel-card">
        <h3>Automatic Lead Assignment Rules</h3>
        <p class="sub">
          Configure how incoming Meta Facebook &amp; Instagram leads are routed to counsellors automatically.
        </p>

        @if (rules(); as r) {
          <div class="rule-row">
            <label class="switch-row">
              <input type="checkbox" [(ngModel)]="roundRobin" [disabled]="!isAdmin" />
              <span>
                <strong>Enable Round-Robin Assignment</strong>
                <small>Distributes new leads evenly across active, available counsellors.</small>
              </span>
            </label>
          </div>

          <div class="rule-row">
            <label class="field-label">
              <span>Fallback / Default Assignee</span>
              <select [(ngModel)]="defaultUserId" [disabled]="!isAdmin">
                <option [ngValue]="null">None (leave unassigned if no counsellor available)</option>
                @for (c of r.counsellors; track c.id) {
                  <option [ngValue]="c.id">{{ c.fullName }} ({{ c.role }})</option>
                }
              </select>
            </label>
          </div>

          @if (isAdmin) {
            <button type="button" class="btn-navy" (click)="saveRules()">Save Assignment Rules</button>
          }
        }
      </section>

      <section class="panel-card">
        <h3>Counsellor Availability &amp; Current Load</h3>
        <p class="sub">Toggle staff availability for incoming round-robin assignments.</p>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role</th>
                <th>Manager</th>
                <th>Open Leads</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              @for (c of rules()?.counsellors || []; track c.id) {
                <tr>
                  <td><strong>{{ c.fullName }}</strong><br /><small>{{ c.email }}</small></td>
                  <td><span class="role-pill">{{ c.role }}</span></td>
                  <td>{{ c.managerName || '—' }}</td>
                  <td><strong>{{ c.openLeadsCount }}</strong></td>
                  <td>
                    <button
                      type="button"
                      class="avail-btn"
                      [class.avail-on]="c.availableForAssignment"
                      [disabled]="!isAdmin"
                      (click)="toggleAvailability(c)"
                    >
                      {{ c.availableForAssignment ? 'Available' : 'Paused' }}
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .assign-grid { display: grid; gap: 16px; }
    .panel-card {
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 20px;
    }
    .panel-card h3 { margin: 0 0 4px; color: #0b1f3a; font-size: 1.05rem; }
    .sub { margin: 0 0 16px; color: #64748b; font-size: 0.85rem; }
    .rule-row { margin-bottom: 14px; }
    .switch-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      cursor: pointer;
    }
    .switch-row strong { display: block; color: #0f172a; font-size: 0.9rem; }
    .switch-row small { color: #64748b; font-size: 0.8rem; }
    .field-label { display: grid; gap: 6px; max-width: 380px; font-size: 0.82rem; font-weight: 700; color: #334155; }
    .field-label select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 6px; }
    .btn-navy {
      padding: 9px 16px;
      background: #0b1f3a;
      color: #fff;
      border: 1px solid #0b1f3a;
      border-radius: 7px;
      font-weight: 700;
      cursor: pointer;
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.74rem; text-transform: uppercase; color: #64748b; }
    .role-pill {
      padding: 3px 8px;
      background: #faf8f3;
      border: 1px solid #e5e1d8;
      border-radius: 5px;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .avail-btn {
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
    }
    .avail-btn.avail-on {
      background: #dcfce7;
      border-color: #86efac;
      color: #166534;
    }
    .avail-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class LeadAssignmentComponent implements OnInit {
  private readonly crmApi = inject(CrmApiService);
  private readonly portalApi = inject(PortalApiService);
  private readonly toast = inject(ToastService);

  @Input() isAdmin = false;

  readonly rules = signal<AssignmentRules | null>(null);
  roundRobin = true;
  defaultUserId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.crmApi.getAssignmentRules().subscribe({
      next: (r) => {
        this.rules.set(r);
        this.roundRobin = r.roundRobinEnabled;
        this.defaultUserId = r.defaultAssigneeUserId;
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load assignment rules.')
    });
  }

  saveRules(): void {
    this.crmApi
      .updateAssignmentRules({
        roundRobinEnabled: this.roundRobin,
        defaultAssigneeUserId: this.defaultUserId
      })
      .subscribe({
        next: (r) => {
          this.rules.set(r);
          this.toast.success('Assignment rules saved.');
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to update assignment rules.')
      });
  }

  toggleAvailability(c: CounsellorOption): void {
    this.portalApi.updateStaff(c.id, { availableForAssignment: !c.availableForAssignment }).subscribe({
      next: () => {
        c.availableForAssignment = !c.availableForAssignment;
        this.toast.success(`${c.fullName} is now ${c.availableForAssignment ? 'available' : 'paused'}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update availability.')
    });
  }
}
