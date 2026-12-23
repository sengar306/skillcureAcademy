import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PortalApiService } from '../../../core/services/portal-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { StaffUser, UserRole } from '../../../shared/models/auth.models';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="staff-stack">
      @if (canManageStaff) {
        <section class="panel-card">
          <h3>Create Staff Account</h3>
          <form [formGroup]="createForm" (ngSubmit)="createStaff()" class="create-grid">
            <input type="text" formControlName="fullName" placeholder="Full Name *" />
            <input type="email" formControlName="email" placeholder="Work Email *" />
            <input type="password" formControlName="password" placeholder="Password (min 6 chars) *" />
            <select formControlName="role">
              <option value="COUNSELLOR">COUNSELLOR</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="TRAINER">TRAINER</option>
              <option value="PLACEMENT_MANAGER">PLACEMENT_MANAGER</option>
              @if (isSuperAdmin) {
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              }
            </select>
            <select formControlName="managerId">
              <option [ngValue]="null">No Manager</option>
              @for (m of managers(); track m.id) {
                <option [ngValue]="m.id">Reports to: {{ m.fullName }}</option>
              }
            </select>
            <button type="submit" class="btn-navy" [disabled]="saving()">
              {{ saving() ? 'Creating...' : 'Create Staff' }}
            </button>
          </form>
        </section>
      }

      <section class="panel-card">
        <div class="panel-head">
          <div>
            <h3>Staff Directory &amp; Role Access</h3>
            <p class="sub">Manage CRM roles, reporting managers, round-robin availability, and account status.</p>
          </div>
          @if (!canManageStaff) {
            <span class="ro-pill">Read-only view</span>
          }
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role</th>
                <th>Manager</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (st of staffList(); track st.id) {
                <tr>
                  <td>
                    <strong>{{ st.fullName }}</strong><br />
                    <small>{{ st.email }}</small>
                  </td>
                  <td>
                    <select [(ngModel)]="st.role" [disabled]="!canModifyRow(st)">
                      @if (isSuperAdmin) {
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      }
                      <option value="ADMIN">ADMIN</option>
                      <option value="MANAGER">MANAGER</option>
                      <option value="COUNSELLOR">COUNSELLOR</option>
                      <option value="TRAINER">TRAINER</option>
                      <option value="PLACEMENT_MANAGER">PLACEMENT_MANAGER</option>
                    </select>
                  </td>
                  <td>
                    <select [(ngModel)]="st.managerId" [disabled]="!canModifyRow(st)">
                      <option [ngValue]="null">None</option>
                      @for (m of managers(); track m.id) {
                        @if (m.id !== st.id) {
                          <option [ngValue]="m.id">{{ m.fullName }}</option>
                        }
                      }
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      class="pill-btn"
                      [class.pill-on]="st.availableForAssignment"
                      [disabled]="!canModifyRow(st)"
                      (click)="toggleAvailable(st)"
                    >
                      {{ st.availableForAssignment ? 'Available' : 'Paused' }}
                    </button>
                  </td>
                  <td>
                    <span class="status-pill" [class.active]="st.active">
                      {{ st.active ? 'Active' : 'Disabled' }}
                    </span>
                  </td>
                  <td>
                    @if (canModifyRow(st)) {
                      <button type="button" class="mini-btn" (click)="saveRow(st)">Save</button>
                      <button type="button" class="mini-btn mini-btn--muted" (click)="toggleActive(st)">
                        {{ st.active ? 'Disable' : 'Enable' }}
                      </button>
                    }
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
    .staff-stack { display: grid; gap: 16px; }
    .panel-card {
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 20px;
    }
    .panel-card h3 { margin: 0 0 4px; color: #0b1f3a; }
    .sub { margin: 0 0 14px; color: #64748b; font-size: 0.84rem; }
    .panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .ro-pill {
      padding: 4px 10px;
      border-radius: 6px;
      background: #faf8f3;
      border: 1px solid #e5e1d8;
      font-size: 0.76rem;
      font-weight: 700;
      color: #475569;
    }
    .create-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 10px;
      margin-top: 12px;
    }
    .create-grid input, .create-grid select {
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.84rem;
    }
    .btn-navy {
      padding: 8px 14px;
      background: #0b1f3a;
      color: #fff;
      border: 1px solid #0b1f3a;
      border-radius: 7px;
      font-weight: 700;
      cursor: pointer;
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.74rem; text-transform: uppercase; color: #64748b; }
    td small { color: #64748b; font-size: 0.76rem; }
    td select { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.8rem; }
    .pill-btn, .mini-btn {
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #cbd5e1;
      background: #faf8f3;
      color: #0b1f3a;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      margin-right: 4px;
    }
    .pill-on { background: #dcfce7; border-color: #86efac; color: #166534; }
    .status-pill {
      padding: 3px 8px;
      border-radius: 5px;
      font-size: 0.72rem;
      font-weight: 700;
      background: #fee2e2;
      color: #991b1b;
    }
    .status-pill.active { background: #dcfce7; color: #166534; }
    .mini-btn--muted { background: #fff; color: #475569; }
    @media (max-width: 1080px) {
      .create-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .create-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class StaffManagementComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly portalApi = inject(PortalApiService);
  private readonly toast = inject(ToastService);

  @Input() canManageStaff = false;
  @Input() isSuperAdmin = false;

  readonly staffList = signal<StaffUser[]>([]);
  readonly saving = signal(false);

  readonly createForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['COUNSELLOR' as UserRole, Validators.required],
    managerId: [null as number | null]
  });

  ngOnInit(): void {
    this.loadStaff();
  }

  managers(): StaffUser[] {
    return this.staffList().filter((u) => ['MANAGER', 'ADMIN', 'SUPER_ADMIN'].includes(u.role) && u.active);
  }

  canModifyRow(st: StaffUser): boolean {
    if (!this.canManageStaff) return false;
    if (st.role === 'SUPER_ADMIN' && !this.isSuperAdmin) return false;
    return true;
  }

  loadStaff(): void {
    this.portalApi.getStaff().subscribe({
      next: (list) => this.staffList.set(list),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load staff directory.')
    });
  }

  createStaff(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      this.toast.error('Please fill all required staff fields.');
      return;
    }
    const v = this.createForm.getRawValue();
    this.saving.set(true);
    this.portalApi
      .createStaff({
        fullName: v.fullName.trim(),
        email: v.email.trim(),
        password: v.password,
        role: v.role,
        managerId: v.managerId,
        availableForAssignment: true
      })
      .subscribe({
        next: (created) => {
          this.saving.set(false);
          this.staffList.set([created, ...this.staffList()]);
          this.createForm.reset({ fullName: '', email: '', password: '', role: 'COUNSELLOR', managerId: null });
          this.toast.success(`Created staff account for ${created.fullName}.`);
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(err?.error?.message || 'Failed to create staff account.');
        }
      });
  }

  saveRow(st: StaffUser): void {
    this.portalApi
      .updateStaff(st.id, {
        role: st.role,
        managerId: st.managerId === null ? 0 : st.managerId
      })
      .subscribe({
        next: (updated) => {
          st.managerName = updated.managerName;
          this.toast.success(`Updated ${st.fullName}.`);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to update staff member.')
      });
  }

  toggleAvailable(st: StaffUser): void {
    this.portalApi.updateStaff(st.id, { availableForAssignment: !st.availableForAssignment }).subscribe({
      next: (updated) => {
        st.availableForAssignment = updated.availableForAssignment;
        this.toast.success(`${st.fullName} assignment availability updated.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update availability.')
    });
  }

  toggleActive(st: StaffUser): void {
    this.portalApi.updateStaff(st.id, { active: !st.active }).subscribe({
      next: (updated) => {
        st.active = updated.active;
        this.toast.success(`${st.fullName} is now ${updated.active ? 'active' : 'disabled'}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update staff status.')
    });
  }
}
