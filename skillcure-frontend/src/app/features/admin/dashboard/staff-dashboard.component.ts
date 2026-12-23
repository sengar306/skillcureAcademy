import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CrmApiService } from '../../../core/services/crm-api.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  AdminBatchItem,
  AdminCourseItem,
  AdminDashboardSummary,
  AdminJobApplicationItem,
  AdminJobItem,
  AdminStudentItem
} from '../../../shared/models/auth.models';
import { CounsellorOption, CrmAnalytics, FollowUpItem } from '../../../shared/models/crm.models';
import { LeadListComponent } from '../components/lead-list.component';
import { FollowUpComponent } from '../components/follow-up.component';
import { LeadAssignmentComponent } from '../components/lead-assignment.component';
import { StaffManagementComponent } from '../components/staff-management.component';
import { MetaIntegrationComponent } from '../components/meta-integration.component';
import { ReportsComponent } from '../components/reports.component';

type CrmTab =
  | 'OVERVIEW'
  | 'ALL_LEADS'
  | 'MY_LEADS'
  | 'FOLLOW_UPS'
  | 'CAMPAIGNS'
  | 'ASSIGNMENT'
  | 'STAFF'
  | 'REPORTS'
  | 'SETTINGS'
  | 'STUDENTS'
  | 'COURSES'
  | 'BATCHES'
  | 'PLACEMENTS';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LeadListComponent,
    FollowUpComponent,
    LeadAssignmentComponent,
    StaffManagementComponent,
    MetaIntegrationComponent,
    ReportsComponent
  ],
  template: `
    <div class="crm-shell">
      <!-- SIDEBAR -->
      <aside class="crm-sidebar">
        <div class="sb-brand">
          <div class="sb-mark"><img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="26" height="26" /></div>
          <div>
            <strong>SkillCure Academy</strong>
            <span>Admissions &amp; Meta CRM</span>
          </div>
        </div>

        <nav class="sb-nav" aria-label="CRM navigation">
          <button type="button" [class.active]="tab() === 'OVERVIEW'" (click)="switchTab('OVERVIEW')">
            Overview
          </button>

          @if (isAdminOrManager()) {
            <button type="button" [class.active]="tab() === 'ALL_LEADS'" (click)="switchTab('ALL_LEADS')">
              All Leads
            </button>
          }

          @if (isCrmRole()) {
            <button type="button" [class.active]="tab() === 'MY_LEADS'" (click)="switchTab('MY_LEADS')">
              My Leads
            </button>
            <button type="button" [class.active]="tab() === 'FOLLOW_UPS'" (click)="switchTab('FOLLOW_UPS')">
              Follow-ups
              @if (reminderCount() > 0) {
                <span class="nav-count">{{ reminderCount() }}</span>
              }
            </button>
          }

          @if (isAdminOrManager()) {
            <button type="button" [class.active]="tab() === 'CAMPAIGNS'" (click)="switchTab('CAMPAIGNS')">
              Campaigns
            </button>
            <button type="button" [class.active]="tab() === 'ASSIGNMENT'" (click)="switchTab('ASSIGNMENT')">
              Lead Assignment
            </button>
            <button type="button" [class.active]="tab() === 'STAFF'" (click)="switchTab('STAFF')">
              Staff Management
            </button>
            <button type="button" [class.active]="tab() === 'REPORTS'" (click)="switchTab('REPORTS')">
              Reports
            </button>
          }

          @if (isAdmin()) {
            <button type="button" [class.active]="tab() === 'SETTINGS'" (click)="switchTab('SETTINGS')">
              Settings (Meta)
            </button>
          }

          <div class="sb-divider">Academy Operations</div>

          @if (hasModule(['STUDENTS'])) {
            <button type="button" [class.active]="tab() === 'STUDENTS'" (click)="switchTab('STUDENTS')">
              Students
            </button>
          }
          @if (hasModule(['COURSES', 'COURSES_VIEW'])) {
            <button type="button" [class.active]="tab() === 'COURSES'" (click)="switchTab('COURSES')">
              Courses
            </button>
          }
          @if (hasModule(['BATCHES', 'BATCHES_VIEW'])) {
            <button type="button" [class.active]="tab() === 'BATCHES'" (click)="switchTab('BATCHES')">
              Batches
            </button>
          }
          @if (hasModule(['PLACEMENTS'])) {
            <button type="button" [class.active]="tab() === 'PLACEMENTS'" (click)="switchTab('PLACEMENTS')">
              Placements
            </button>
          }
        </nav>

        <div class="sb-foot">
          <a routerLink="/" class="sb-site-link">← Public Website</a>
          <button type="button" class="sb-logout" (click)="auth.logout('/admin/login')">Sign Out</button>
        </div>
      </aside>

      <!-- MAIN WORKSPACE -->
      <div class="crm-workspace">
        <!-- TOP NAVIGATION -->
        <header class="crm-topbar">
          <div class="top-title">
            <span class="top-eyebrow">SkillCure Admin Console</span>
            <h1>{{ pageTitle() }}</h1>
          </div>

          <div class="top-controls">
            @if (isCrmRole()) {
              <div class="top-search">
                <input
                  type="search"
                  [(ngModel)]="topSearch"
                  (keyup.enter)="runTopSearch()"
                  placeholder="Search leads by name, phone, Meta ID..."
                />
                <button type="button" (click)="runTopSearch()">Go</button>
              </div>

              <div class="notif-wrap">
                <button type="button" class="notif-btn" (click)="showReminders.set(!showReminders())" aria-label="Follow-up reminders">
                  🔔
                  @if (reminderCount() > 0) {
                    <span class="notif-dot">{{ reminderCount() }}</span>
                  }
                </button>
                @if (showReminders()) {
                  <div class="notif-pop">
                    <div class="notif-head">
                      <strong>Follow-up Reminders</strong>
                      <button type="button" (click)="switchTab('FOLLOW_UPS'); showReminders.set(false)">View All</button>
                    </div>
                    @if (reminders().length === 0) {
                      <p class="notif-empty">No overdue or pending reminders today.</p>
                    } @else {
                      @for (r of reminders().slice(0, 5); track r.id) {
                        <div class="notif-item" (click)="switchTab('FOLLOW_UPS'); showReminders.set(false)">
                          <strong>{{ r.leadName }}</strong>
                          <span>{{ r.scheduledAt | date:'short' }} • {{ r.notes || 'Follow-up due' }}</span>
                        </div>
                      }
                    }
                  </div>
                }
              </div>
            }

            <div class="profile-chip">
              <div class="profile-avatar">{{ staffInitials() }}</div>
              <div class="profile-meta">
                <strong>{{ auth.user()?.fullName || 'Staff' }}</strong>
                <span class="role-badge">{{ auth.user()?.role }}</span>
              </div>
            </div>

            <button type="button" class="top-logout" (click)="auth.logout('/admin/login')">Logout</button>
          </div>
        </header>

        <!-- TOASTS -->
        @if (toast.toasts().length > 0) {
          <div class="toast-stack">
            @for (t of toast.toasts(); track t.id) {
              <div class="toast-item" [attr.data-type]="t.type">
                <span>{{ t.message }}</span>
                <button type="button" (click)="toast.dismiss(t.id)">✕</button>
              </div>
            }
          </div>
        }

        <main class="crm-content">
          @if (tab() === 'OVERVIEW') {
            @if (isCrmRole() && analytics(); as a) {
              <div class="kpi-grid">
                <div class="kpi-card"><span>Total Leads</span><strong>{{ a.totalLeads }}</strong></div>
                <div class="kpi-card"><span>New Leads</span><strong>{{ a.newLeads }}</strong></div>
                <div class="kpi-card"><span>Contacted Leads</span><strong>{{ a.contactedLeads }}</strong></div>
                <div class="kpi-card"><span>Interested Leads</span><strong>{{ a.interestedLeads }}</strong></div>
                <div class="kpi-card kpi-card--gold"><span>Converted Leads</span><strong>{{ a.convertedLeads }}</strong></div>
                <div class="kpi-card"><span>Lost Leads</span><strong>{{ a.lostLeads }}</strong></div>
                <div class="kpi-card"><span>Today's Leads</span><strong>{{ a.todayLeads }}</strong></div>
                <div class="kpi-card">
                  <span>Pending Follow-ups</span>
                  <strong>{{ a.pendingFollowUps }}</strong>
                  @if (a.overdueFollowUps > 0) {
                    <small class="overdue-note">{{ a.overdueFollowUps }} overdue</small>
                  }
                </div>
              </div>

              <app-reports [analytics]="a" />
            } @else {
              @if (summary(); as s) {
              <div class="kpi-grid">
                <div class="kpi-card"><span>Total Students</span><strong>{{ s.totalStudents }}</strong></div>
                <div class="kpi-card"><span>Active Enrollments</span><strong>{{ s.totalEnrollments }}</strong></div>
                <div class="kpi-card"><span>Published Courses</span><strong>{{ s.publishedCourses }}</strong></div>
                <div class="kpi-card"><span>Upcoming Batches</span><strong>{{ s.upcomingBatches }}</strong></div>
                <div class="kpi-card"><span>Active Job Drives</span><strong>{{ s.activeJobDrives }}</strong></div>
                <div class="kpi-card"><span>Job Applications</span><strong>{{ s.totalJobApplications }}</strong></div>
              </div>
              }
            }
          }

          @if (tab() === 'ALL_LEADS') {
            <app-lead-list
              scope="all"
              [initialSearch]="appliedSearch()"
              [canAssign]="isAdminOrManager()"
              (dataChanged)="refreshCrmState()"
            />
          }

          @if (tab() === 'MY_LEADS') {
            <app-lead-list
              scope="mine"
              [initialSearch]="appliedSearch()"
              [canAssign]="isAdminOrManager()"
              (dataChanged)="refreshCrmState()"
            />
          }

          @if (tab() === 'FOLLOW_UPS') {
            <app-follow-up
              [counsellors]="counsellors()"
              [canAssign]="isAdminOrManager()"
              (updated)="refreshCrmState()"
            />
          }

          @if (tab() === 'CAMPAIGNS') {
            <section class="panel-card">
              <div class="panel-head">
                <div>
                  <h3>Facebook &amp; Instagram Ad Campaigns</h3>
                  <p>Live campaign attribution and conversion metrics from Meta Lead Ads.</p>
                </div>
                <button type="button" class="btn-outline" (click)="refreshCrmState()">Refresh</button>
              </div>
              @if ((analytics()?.campaignPerformance || []).length === 0) {
                <div class="empty-box">No Meta ad campaigns recorded yet.</div>
              } @else {
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Campaign Name</th>
                        <th>Campaign ID</th>
                        <th>Platform</th>
                        <th>Total Leads</th>
                        <th>Interested</th>
                        <th>Converted</th>
                        <th>Conversion Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (c of analytics()?.campaignPerformance || []; track c.campaignId + c.campaignName) {
                        <tr>
                          <td><strong>{{ c.campaignName }}</strong></td>
                          <td class="mono">{{ c.campaignId }}</td>
                          <td>{{ c.platform }}</td>
                          <td>{{ c.totalLeads }}</td>
                          <td>{{ c.interestedLeads }}</td>
                          <td><strong>{{ c.convertedLeads }}</strong></td>
                          <td>{{ c.conversionRatePercent }}%</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </section>
          }

          @if (tab() === 'ASSIGNMENT') {
            <app-lead-assignment [isAdmin]="isAdmin()" />
          }

          @if (tab() === 'STAFF') {
            <app-staff-management [canManageStaff]="isAdmin()" [isSuperAdmin]="isSuperAdmin()" />
          }

          @if (tab() === 'REPORTS') {
            <app-reports [analytics]="analytics()" />
          }

          @if (tab() === 'SETTINGS') {
            <app-meta-integration (leadSimulated)="refreshCrmState()" />
          }

          @if (tab() === 'STUDENTS') {
            <section class="panel-card">
              <h3>Registered Students</h3>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Student</th><th>Education</th><th>Track &amp; Resume</th><th>Enrollments</th></tr></thead>
                  <tbody>
                    @for (st of students(); track st.userId) {
                      <tr>
                        <td><strong>{{ st.fullName || 'Pending Onboarding' }}</strong><br /><small>{{ st.phone || 'No phone' }} • {{ st.email || 'No email' }}</small></td>
                        <td>{{ st.degree || '—' }} ({{ st.graduationYear || '—' }})</td>
                        <td>{{ st.careerTrack || st.interestedCourseTitle || '—' }}<br /><small>{{ st.resumeFileName || st.resumeUrl || 'No resume' }}</small></td>
                        <td>
                          @for (e of st.enrollments; track e.id) {
                            <span class="chip">{{ e.courseTitle }} ({{ e.progressPercent }}%)</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          @if (tab() === 'COURSES') {
            <section class="panel-card">
              <h3>Courses Catalog</h3>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Course</th><th>Category</th><th>Mode &amp; Duration</th><th>Fee</th><th>Published</th></tr></thead>
                  <tbody>
                    @for (c of courses(); track c.id) {
                      <tr>
                        <td><strong>{{ c.title }}</strong><br /><small>{{ c.slug }}</small></td>
                        <td>{{ c.categoryName }}</td>
                        <td>{{ c.deliveryMode }} • {{ c.duration }}</td>
                        <td>{{ c.publishedFee }}</td>
                        <td>
                          <button type="button" class="btn-outline" [disabled]="!canEditCourses()" (click)="toggleCoursePublished(c)">
                            {{ c.published ? 'Published' : 'Hidden' }}
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          @if (tab() === 'BATCHES') {
            <section class="panel-card">
              <h3>Batches Schedule</h3>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Batch</th><th>Course</th><th>Schedule</th><th>Seats Left</th><th>Status</th></tr></thead>
                  <tbody>
                    @for (b of batches(); track b.id) {
                      <tr>
                        <td><strong>{{ b.batchName }}</strong><br /><small>{{ b.batchCode }}</small></td>
                        <td>{{ b.courseTitle }}</td>
                        <td>{{ b.scheduleText }} ({{ b.startDate }})</td>
                        <td>{{ b.seatsRemaining }} / {{ b.capacity }}</td>
                        <td>{{ b.status }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          @if (tab() === 'PLACEMENTS') {
            <section class="panel-card">
              <h3>Student Job Applications</h3>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Student</th><th>Company / Role</th><th>Status</th><th>Notes</th><th>Save</th></tr></thead>
                  <tbody>
                    @for (app of applications(); track app.id) {
                      <tr>
                        <td><strong>{{ app.studentName || app.studentPhone }}</strong><br /><small>{{ app.studentEmail }}</small></td>
                        <td>{{ app.companyName }} — {{ app.roleTitle }}</td>
                        <td>
                          <select [(ngModel)]="app.status">
                            <option value="APPLIED">APPLIED</option>
                            <option value="SHORTLISTED">SHORTLISTED</option>
                            <option value="INTERVIEWING">INTERVIEWING</option>
                            <option value="OFFERED">OFFERED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                        </td>
                        <td><input type="text" [(ngModel)]="app.notes" class="inline-inp" /></td>
                        <td><button type="button" class="btn-outline" (click)="saveApplication(app)">Save</button></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .crm-shell {
      display: grid;
      grid-template-columns: 260px 1fr;
      min-height: 100vh;
      background: #f1f5f9;
    }
    .crm-sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      background: linear-gradient(180deg, #091830 0%, #0f2747 100%);
      color: #cbd5e1;
      padding: 22px 14px;
      display: flex;
      flex-direction: column;
      border-right: 1px solid rgba(255, 255, 255, 0.08);
    }
    .sb-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 4px 8px 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      margin-bottom: 14px;
    }
    .sb-mark {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #ffffff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.25);
    }
    .sb-mark img { width: 26px; height: 26px; object-fit: contain; }
    .sb-brand strong { display: block; color: #f8fafc; font-size: 0.95rem; letter-spacing: -0.01em; }
    .sb-brand span { font-size: 0.74rem; color: #94a3b8; }
    .sb-nav { display: grid; gap: 4px; }
    .sb-nav button {
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      color: #cbd5e1;
      padding: 10px 12px;
      border-radius: 9px;
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .sb-nav button:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }
    .sb-nav button.active {
      background: linear-gradient(90deg, rgba(37, 99, 235, 0.34), rgba(37, 99, 235, 0.14));
      border-color: rgba(96, 165, 250, 0.45);
      color: #ffffff;
      box-shadow: inset 3px 0 0 #f59e0b;
    }
    .nav-count {
      background: #f59e0b;
      color: #091830;
      font-size: 0.7rem;
      font-weight: 800;
      padding: 1px 7px;
      border-radius: 999px;
    }
    .sb-divider {
      margin: 14px 10px 4px;
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: #64748b;
      font-weight: 700;
    }
    .sb-foot {
      margin-top: auto;
      padding-top: 16px;
      display: grid;
      gap: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .sb-site-link {
      text-align: center;
      padding: 8px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.07);
      color: #e2e8f0;
      font-size: 0.82rem;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.15s ease;
    }
    .sb-site-link:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
    .sb-logout {
      width: 100%;
      padding: 9px;
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(248, 113, 113, 0.28);
      color: #fca5a5;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .sb-logout:hover { background: rgba(239, 68, 68, 0.2); }
    .crm-workspace {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .crm-topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid #e2e8f0;
      padding: 14px 26px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }
    .top-eyebrow {
      display: block;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #2563eb;
      margin-bottom: 2px;
    }
    .top-title h1 {
      margin: 0;
      font-size: 1.28rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.015em;
    }
    .top-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .top-search {
      display: flex;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      overflow: hidden;
      background: #f8fafc;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .top-search:focus-within {
      border-color: #2563eb;
      background: #fff;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
    .top-search input {
      border: none;
      background: transparent;
      padding: 8px 12px;
      font-size: 0.84rem;
      width: 240px;
      outline: none;
    }
    .top-search button {
      border: none;
      background: #0f172a;
      color: #fff;
      padding: 8px 14px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }
    .notif-wrap { position: relative; }
    .notif-btn {
      position: relative;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      width: 38px;
      height: 38px;
      cursor: pointer;
      display: grid;
      place-items: center;
    }
    .notif-btn:hover { background: #eff6ff; border-color: #bfdbfe; }
    .notif-dot {
      position: absolute;
      top: -5px;
      right: -5px;
      background: #b91c1c;
      color: #fff;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: 999px;
    }
    .notif-pop {
      position: absolute;
      right: 0;
      top: 42px;
      width: 300px;
      background: #fff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      box-shadow: 0 14px 30px rgba(11, 31, 58, 0.16);
      padding: 12px;
      z-index: 600;
    }
    .notif-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 0.84rem;
    }
    .notif-head button { background: none; border: none; color: #0b1f3a; font-weight: 700; cursor: pointer; }
    .notif-item {
      padding: 8px;
      border-radius: 6px;
      cursor: pointer;
      border-bottom: 1px solid #f1ede4;
      font-size: 0.8rem;
    }
    .notif-item:hover { background: #faf8f3; }
    .notif-item strong { display: block; color: #0b1f3a; }
    .notif-item span { color: #64748b; font-size: 0.74rem; }
    .notif-empty { margin: 8px 0; font-size: 0.8rem; color: #64748b; }
    .profile-chip {
      display: flex;
      align-items: center;
      gap: 9px;
      padding-left: 12px;
      border-left: 1px solid #e2e8f0;
    }
    .profile-avatar {
      width: 32px;
      height: 32px;
      border-radius: 999px;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: #fff;
      font-size: 0.74rem;
      font-weight: 800;
      display: grid;
      place-items: center;
    }
    .profile-meta { display: flex; align-items: center; gap: 8px; font-size: 0.84rem; color: #0f172a; }
    .role-badge {
      padding: 3px 9px;
      border-radius: 999px;
      background: #fef3c7;
      border: 1px solid #fcd34d;
      color: #92400e;
      font-size: 0.69rem;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .top-logout {
      padding: 7px 13px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #fff;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      color: #0f172a;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .top-logout:hover { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
    .toast-stack {
      position: fixed;
      bottom: 20px;
      right: 20px;
      display: grid;
      gap: 8px;
      z-index: 1200;
    }
    .toast-item {
      background: #0b1f3a;
      color: #fff;
      padding: 10px 14px;
      border-radius: 8px;
      border-left: 4px solid #c59b27;
      font-size: 0.85rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 12px 26px rgba(0, 0, 0, 0.2);
    }
    .toast-item[data-type='success'] { border-left-color: #22c55e; }
    .toast-item[data-type='error'] { border-left-color: #ef4444; background: #7f1d1d; }
    .toast-item button { background: none; border: none; color: #fff; cursor: pointer; }
    .crm-content {
      padding: 24px 26px 48px;
      display: grid;
      gap: 20px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
    }
    .kpi-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .kpi-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px -12px rgba(15, 23, 42, 0.16);
    }
    .kpi-card--gold {
      border-color: #fcd34d;
      background: linear-gradient(135deg, #fffbeb 0%, #ffffff 100%);
    }
    .kpi-card span {
      display: block;
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #64748b;
      margin-bottom: 6px;
    }
    .kpi-card strong {
      font-size: 1.65rem;
      color: #0f172a;
      font-variant-numeric: tabular-nums;
    }
    .overdue-note {
      display: block;
      color: #b91c1c;
      font-size: 0.74rem;
      font-weight: 700;
      margin-top: 2px;
    }
    .panel-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      gap: 10px;
    }
    .panel-card h3 { margin: 0 0 4px; color: #0b1f3a; }
    .panel-head p { margin: 0; color: #64748b; font-size: 0.84rem; }
    .btn-outline {
      padding: 6px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #fff;
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.74rem; text-transform: uppercase; color: #64748b; }
    .mono { font-family: ui-monospace, monospace; font-size: 0.78rem; }
    .chip {
      display: inline-block;
      padding: 2px 8px;
      background: #faf8f3;
      border: 1px solid #e5e1d8;
      border-radius: 5px;
      font-size: 0.74rem;
      margin: 2px;
    }
    .inline-inp { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
    .empty-box { padding: 30px; text-align: center; color: #64748b; }
    @media (max-width: 1020px) {
      .crm-shell { grid-template-columns: 1fr; }
      .crm-sidebar { position: static; height: auto; }
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .kpi-grid { grid-template-columns: 1fr; }
      .top-search input { width: 150px; }
    }
  `]
})
export class StaffDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly crmApi = inject(CrmApiService);
  private readonly portalApi = inject(PortalApiService);
  readonly toast = inject(ToastService);

  readonly tab = signal<CrmTab>('OVERVIEW');
  readonly summary = signal<AdminDashboardSummary | null>(null);
  readonly analytics = signal<CrmAnalytics | null>(null);
  readonly counsellors = signal<CounsellorOption[]>([]);
  readonly reminders = signal<FollowUpItem[]>([]);
  readonly students = signal<AdminStudentItem[]>([]);
  readonly courses = signal<AdminCourseItem[]>([]);
  readonly batches = signal<AdminBatchItem[]>([]);
  readonly applications = signal<AdminJobApplicationItem[]>([]);
  readonly jobs = signal<AdminJobItem[]>([]);

  readonly showReminders = signal(false);
  readonly appliedSearch = signal('');
  topSearch = '';

  readonly isSuperAdmin = computed(() => this.auth.user()?.role === 'SUPER_ADMIN');
  readonly isAdmin = computed(() => ['SUPER_ADMIN', 'ADMIN'].includes(this.auth.user()?.role || ''));
  readonly isAdminOrManager = computed(() => ['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(this.auth.user()?.role || ''));
  readonly isCrmRole = computed(() =>
    ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR'].includes(this.auth.user()?.role || '')
  );
  readonly canEditCourses = computed(() =>
    ['SUPER_ADMIN', 'ADMIN', 'TRAINER'].includes(this.auth.user()?.role || '')
  );
  readonly reminderCount = computed(() => this.reminders().length);

  ngOnInit(): void {
    this.portalApi.getAdminDashboard().subscribe({
      next: (s) => this.summary.set(s),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load dashboard overview.')
    });
    if (this.isCrmRole()) {
      this.refreshCrmState();
    }
  }

  hasModule(mods: string[]): boolean {
    const allowed = this.summary()?.allowedModules ?? [];
    return mods.some((m) => allowed.includes(m));
  }

  pageTitle(): string {
    return switchTitle(this.tab());
  }

  staffInitials(): string {
    const name = this.auth.user()?.fullName || 'SA';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
  }

  switchTab(next: CrmTab): void {
    this.tab.set(next);
    if (next === 'OVERVIEW' || next === 'REPORTS' || next === 'CAMPAIGNS') {
      if (this.isCrmRole()) this.loadAnalytics();
    }
    if (next === 'STUDENTS') this.portalApi.getStudents().subscribe((r) => this.students.set(r));
    if (next === 'COURSES') this.portalApi.getCourses().subscribe((r) => this.courses.set(r));
    if (next === 'BATCHES') this.portalApi.getBatches().subscribe((r) => this.batches.set(r));
    if (next === 'PLACEMENTS') {
      this.portalApi.getJobs().subscribe((r) => this.jobs.set(r));
      this.portalApi.getJobApplications().subscribe((r) => this.applications.set(r));
    }
  }

  runTopSearch(): void {
    this.appliedSearch.set(this.topSearch.trim());
    this.tab.set(this.isAdminOrManager() ? 'ALL_LEADS' : 'MY_LEADS');
  }

  refreshCrmState(): void {
    this.loadAnalytics();
    this.crmApi.listFollowUps('OVERDUE').subscribe({
      next: (overdue) => {
        this.crmApi.listFollowUps('TODAY').subscribe({
          next: (today) => {
            const seen = new Set<number>();
            const merged: FollowUpItem[] = [];
            for (const item of [...overdue, ...today]) {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                merged.push(item);
              }
            }
            this.reminders.set(merged);
          },
          error: () => this.reminders.set(overdue)
        });
      },
      error: () => {}
    });
    if (this.isAdminOrManager()) {
      this.crmApi.getCounsellors().subscribe({ next: (c) => this.counsellors.set(c), error: () => {} });
    }
  }

  loadAnalytics(): void {
    this.crmApi.getAnalytics().subscribe({
      next: (a) => this.analytics.set(a),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load CRM analytics.')
    });
  }

  toggleCoursePublished(c: AdminCourseItem): void {
    this.portalApi.updateCourse(c.id, { published: !c.published }).subscribe({
      next: (u) => {
        c.published = u.published;
        this.toast.success(`Updated publish state for ${c.title}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update course.')
    });
  }

  saveApplication(app: AdminJobApplicationItem): void {
    this.portalApi.updateJobApplication(app.id, { status: app.status, notes: app.notes ?? undefined }).subscribe({
      next: () => this.toast.success('Placement application updated.'),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update application.')
    });
  }
}

function switchTitle(tab: CrmTab): string {
  switch (tab) {
    case 'OVERVIEW': return 'Executive CRM Overview';
    case 'ALL_LEADS': return 'All Leads Pipeline';
    case 'MY_LEADS': return 'My Assigned Leads';
    case 'FOLLOW_UPS': return 'Follow-up Manager';
    case 'CAMPAIGNS': return 'Meta Ad Campaigns';
    case 'ASSIGNMENT': return 'Lead Assignment & Routing';
    case 'STAFF': return 'Staff & Role Management';
    case 'REPORTS': return 'Analytics & Conversion Reports';
    case 'SETTINGS': return 'Meta Lead Ads Integration Settings';
    case 'STUDENTS': return 'Registered Students';
    case 'COURSES': return 'Courses Catalog';
    case 'BATCHES': return 'Batches Schedule';
    case 'PLACEMENTS': return 'Placements & Hiring Drives';
  }
}
