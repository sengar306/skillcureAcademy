import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CrmApiService } from '../../../core/services/crm-api.service';
import {
  MentorAptitudePaperItem,
  MentorNoteItem,
  PortalApiService
} from '../../../core/services/portal-api.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  AdminBatchItem,
  AdminCourseItem,
  AdminDashboardSummary,
  AdminJobApplicationItem,
  AdminStudentItem
} from '../../../shared/models/auth.models';
import { CourseCategory, PlacedStudent } from '../../../shared/models/public.models';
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
  | 'MENTOR_NOTES'
  | 'APTITUDE'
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
    <!-- CLEAN FIXED TOP BAR -->
    <header class="stf-header">
      <div class="hd-left">
        <button
          type="button"
          class="rail-btn"
          (click)="sidebarCollapsed.set(!sidebarCollapsed())"
          [title]="sidebarCollapsed() ? 'Pin Sidebar' : 'Collapse Sidebar (Hover to Show)'"
          aria-label="Toggle sidebar"
        >
          {{ sidebarCollapsed() ? '☰' : '◀' }}
        </button>
        <a routerLink="/" class="hd-brand">
          <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="32" height="32" />
          <span>SkillCure <strong>Staff</strong></span>
        </a>
      </div>

      <div class="hd-right">
        @if (isCrmRole()) {
          <div class="top-search">
            <input
              type="search"
              [(ngModel)]="topSearch"
              (keyup.enter)="runTopSearch()"
              placeholder="Search leads..."
            />
            <button type="button" (click)="runTopSearch()">Search</button>
          </div>

          <div class="notif-wrap">
            <button type="button" class="rail-btn" (click)="showReminders.set(!showReminders())" aria-label="Follow-up reminders">
              🔔
              @if (reminderCount() > 0) { <span class="notif-dot">{{ reminderCount() }}</span> }
            </button>
            @if (showReminders()) {
              <div class="notif-pop clean-card">
                <div class="pop-head">
                  <strong>Follow-up Reminders</strong>
                  <button type="button" class="link-inline" (click)="switchTab('FOLLOW_UPS'); showReminders.set(false)">View All</button>
                </div>
                @if (reminders().length === 0) {
                  <p class="muted">No pending reminders today.</p>
                } @else {
                  @for (r of reminders().slice(0, 5); track r.id) {
                    <div class="notif-item" (click)="switchTab('FOLLOW_UPS'); showReminders.set(false)">
                      <strong>{{ r.leadName }}</strong>
                      <small>{{ r.scheduledAt | date:'short' }} · {{ r.notes || 'Follow-up' }}</small>
                    </div>
                  }
                }
              </div>
            }
          </div>
        }

        <div class="hd-user">
          <span class="hd-avatar">{{ staffInitials() }}</span>
          <span class="hd-name">{{ auth.user()?.fullName || 'Staff' }} · {{ auth.user()?.role }}</span>
        </div>
        <button type="button" class="hd-logout" (click)="auth.logout('/admin/login')">Sign Out</button>
      </div>
    </header>

    <!-- CLEAN 2-COLUMN WHITE SHELL -->
    <div class="stf-shell" [class.is-collapsed]="sidebarCollapsed()">
      <aside class="stf-sidebar" [class.collapsed]="sidebarCollapsed()">
        <nav class="sb-menu" aria-label="Staff navigation">
          <button type="button" [class.active]="tab() === 'OVERVIEW'" (click)="switchTab('OVERVIEW')" title="Overview">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
            <span class="lbl">Overview</span>
          </button>

          @if (isCrmRole()) {
            <div class="sb-section-lbl">Leads &amp; Enquiries</div>
            <button type="button" [class.active]="tab() === 'ALL_LEADS'" (click)="switchTab('ALL_LEADS')" title="All Leads">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span class="lbl">All Leads &amp; Interests</span>
            </button>
            <button type="button" [class.active]="tab() === 'MY_LEADS'" (click)="switchTab('MY_LEADS')" title="My Leads">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M6 20v-1a6 6 0 0 1 12 0v1"/></svg>
              <span class="lbl">My Assigned Leads</span>
            </button>
            <button type="button" [class.active]="tab() === 'FOLLOW_UPS'" (click)="switchTab('FOLLOW_UPS')" title="Follow-ups">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
              <span class="lbl">Follow-ups</span>
              @if (reminderCount() > 0) { <span class="nav-cnt">{{ reminderCount() }}</span> }
            </button>
          }

          @if (isAdminOrManager()) {
            <button type="button" [class.active]="tab() === 'CAMPAIGNS'" (click)="switchTab('CAMPAIGNS')" title="Meta Campaigns">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>
              <span class="lbl">Meta Campaigns</span>
            </button>
            <button type="button" [class.active]="tab() === 'ASSIGNMENT'" (click)="switchTab('ASSIGNMENT')" title="Lead Routing">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/></svg>
              <span class="lbl">Lead Routing</span>
            </button>
            <button type="button" [class.active]="tab() === 'REPORTS'" (click)="switchTab('REPORTS')" title="Reports">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              <span class="lbl">Reports</span>
            </button>
          }

          <div class="sb-section-lbl">Mentor &amp; Academy</div>

          @if (hasModule(['COURSES', 'COURSES_VIEW'])) {
            <button type="button" [class.active]="tab() === 'COURSES'" (click)="switchTab('COURSES')" title="Courses CRUD">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-5"/></svg>
              <span class="lbl">Courses (CRUD)</span>
            </button>
          }
          @if (hasModule(['MENTOR_NOTES'])) {
            <button type="button" [class.active]="tab() === 'MENTOR_NOTES'" (click)="switchTab('MENTOR_NOTES')" title="Mentor Notes">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5Z"/></svg>
              <span class="lbl">Mentor Notes</span>
            </button>
          }
          @if (hasModule(['APTITUDE'])) {
            <button type="button" [class.active]="tab() === 'APTITUDE'" (click)="switchTab('APTITUDE')" title="Aptitude Builder">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/></svg>
              <span class="lbl">Aptitude Builder</span>
            </button>
          }
          @if (hasModule(['STUDENTS'])) {
            <button type="button" [class.active]="tab() === 'STUDENTS'" (click)="switchTab('STUDENTS')" title="Students">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              <span class="lbl">Students</span>
            </button>
          }
          @if (hasModule(['BATCHES', 'BATCHES_VIEW'])) {
            <button type="button" [class.active]="tab() === 'BATCHES'" (click)="switchTab('BATCHES')" title="Batches">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span class="lbl">Batches</span>
            </button>
          }
          @if (hasModule(['PLACEMENTS'])) {
            <button type="button" [class.active]="tab() === 'PLACEMENTS'" (click)="switchTab('PLACEMENTS')" title="Placements">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
              <span class="lbl">Placements</span>
            </button>
          }

          @if (isAdmin()) {
            <div class="sb-section-lbl">Administration</div>
            <button type="button" [class.active]="tab() === 'STAFF'" (click)="switchTab('STAFF')" title="Staff Roles">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span class="lbl">Staff Roles</span>
            </button>
            <button type="button" [class.active]="tab() === 'SETTINGS'" (click)="switchTab('SETTINGS')" title="Meta Settings">
              <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              <span class="lbl">Meta Settings</span>
            </button>
          }
        </nav>

        <div class="sb-bottom">
          <a routerLink="/" class="sb-ext" title="Public Website">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>
            <span class="lbl">Public Website</span>
          </a>
        </div>
      </aside>

      <!-- SPACIOUS WORKSPACE -->
      <main class="stf-main">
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

        @if (tab() === 'OVERVIEW') {
          <section class="clean-card head-card">
            <div>
              <h1>{{ pageTitle() }}</h1>
              <p class="muted">View website enquiries, student course interests, mentor notes, and courses cleanly.</p>
            </div>
            <div class="hd-left">
              @if (isCrmRole()) {
                <button type="button" class="pill-btn pill-btn--soft" (click)="switchTab('ALL_LEADS')">All Leads &amp; Interests →</button>
              }
              @if (canEditCourses()) {
                <button type="button" class="pill-btn pill-btn--primary" (click)="switchTab('COURSES')">Manage Courses →</button>
              }
            </div>
          </section>

          @if (isCrmRole() && analytics(); as a) {
            <div class="kpi-grid">
              <div class="kpi-card"><span>Total Leads</span><strong>{{ a.totalLeads }}</strong></div>
              <div class="kpi-card"><span>New Leads</span><strong>{{ a.newLeads }}</strong></div>
              <div class="kpi-card"><span>Interested</span><strong>{{ a.interestedLeads }}</strong></div>
              <div class="kpi-card kpi-card--blue"><span>Converted</span><strong>{{ a.convertedLeads }}</strong></div>
              <div class="kpi-card"><span>Today's Leads</span><strong>{{ a.todayLeads }}</strong></div>
              <div class="kpi-card"><span>Follow-ups</span><strong>{{ a.pendingFollowUps }}</strong></div>
            </div>
            <app-reports [analytics]="a" />
          } @else {
            @if (summary(); as s) {
            <div class="kpi-grid">
              <div class="kpi-card"><span>Total Students</span><strong>{{ s.totalStudents }}</strong></div>
              <div class="kpi-card"><span>Published Courses</span><strong>{{ s.publishedCourses }}</strong></div>
              <div class="kpi-card"><span>Upcoming Batches</span><strong>{{ s.upcomingBatches }}</strong></div>
              <div class="kpi-card"><span>Active Job Drives</span><strong>{{ s.activeJobDrives }}</strong></div>
            </div>
            }
          }
        }

        @if (tab() === 'ALL_LEADS') {
          <section class="clean-card head-card" style="margin-bottom: -4px;">
            <div>
              <h1>All Leads (Website Enquiries + Student Course Interests + Meta)</h1>
              <p class="muted">Filter by source: choose <strong>Student Course Interest</strong> to see logged-in learners who clicked Show Interest.</p>
            </div>
          </section>
          <app-lead-list
            scope="all"
            [initialSearch]="appliedSearch()"
            [canAssign]="isAdminOrManager()"
            (dataChanged)="refreshCrmState()"
          />
        }

        @if (tab() === 'MY_LEADS') {
          <section class="clean-card head-card" style="margin-bottom: -4px;">
            <div>
              <h1>My Assigned Leads</h1>
              <p class="muted">Call assigned leads, update remarks, and schedule timely follow-ups.</p>
            </div>
          </section>
          <app-lead-list
            scope="mine"
            [initialSearch]="appliedSearch()"
            [canAssign]="isAdminOrManager()"
            (dataChanged)="refreshCrmState()"
          />
        }

        @if (tab() === 'FOLLOW_UPS') {
          <app-follow-up [counsellors]="counsellors()" [canAssign]="isAdminOrManager()" (updated)="refreshCrmState()" />
        }

        @if (tab() === 'CAMPAIGNS') {
          <section class="clean-card pad-card">
            <div class="sub-top" style="margin-bottom: 12px;">
              <div>
                <h2>Facebook &amp; Instagram Ad Campaigns</h2>
                <p class="muted">Live campaign performance &amp; conversion attribution.</p>
              </div>
              <button type="button" class="pill-btn pill-btn--soft" (click)="refreshCrmState()">Refresh</button>
            </div>
            @if ((analytics()?.campaignPerformance || []).length === 0) {
              <div class="empty-box">No Meta ad campaigns recorded yet.</div>
            } @else {
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Campaign</th><th>Platform</th><th>Total</th><th>Interested</th><th>Converted</th><th>Conv %</th></tr></thead>
                  <tbody>
                    @for (c of analytics()?.campaignPerformance || []; track c.campaignId + c.campaignName) {
                      <tr>
                        <td><strong>{{ c.campaignName }}</strong><br /><small class="muted">{{ c.campaignId }}</small></td>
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

        @if (tab() === 'ASSIGNMENT') { <app-lead-assignment [isAdmin]="isAdmin()" /> }
        @if (tab() === 'STAFF') { <app-staff-management [canManageStaff]="isAdmin()" [isSuperAdmin]="isSuperAdmin()" /> }
        @if (tab() === 'REPORTS') { <app-reports [analytics]="analytics()" /> }
        @if (tab() === 'SETTINGS') { <app-meta-integration (leadSimulated)="refreshCrmState()" /> }

        @if (tab() === 'STUDENTS') {
          <section class="clean-card pad-card">
            <h2>Registered Students ({{ students().length }})</h2>
            <div class="table-wrap" style="margin-top: 12px;">
              <table>
                <thead><tr><th>Student</th><th>Education</th><th>Interested Course</th><th>Enrollments</th></tr></thead>
                <tbody>
                  @for (st of students(); track st.userId) {
                    <tr>
                      <td><strong>{{ st.fullName || 'Pending' }}</strong><br /><small class="muted">{{ st.phone || st.email }}</small></td>
                      <td>{{ st.degree || '—' }} ({{ st.graduationYear || '—' }})</td>
                      <td>{{ st.interestedCourseTitle || st.careerTrack || '—' }}</td>
                      <td>
                        @for (e of st.enrollments; track e.id) {
                          <span class="soft-chip">{{ e.courseTitle }} ({{ e.progressPercent }}%)</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <!-- COURSES CRUD TAB -->
        @if (tab() === 'COURSES') {
          <section class="clean-card head-card">
            <div>
              <h1>Courses Manager (Create, Edit, Publish, Delete)</h1>
              <p class="muted">{{ courses().length }} courses synced to public website &amp; Student Portal.</p>
            </div>
            <div class="hd-left">
              <input type="search" class="clean-search" [(ngModel)]="courseFilter" placeholder="Filter courses..." />
              @if (canEditCourses()) {
                <button type="button" class="pill-btn pill-btn--primary" (click)="openNewCourseModal()">+ Add New Course</button>
              }
            </div>
          </section>

          <section class="clean-card pad-card">
            <div class="table-wrap">
              <table>
                <thead><tr><th>Course</th><th>Category</th><th>Duration &amp; Mode</th><th>Fee</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  @for (c of filteredCourses(); track c.id) {
                    <tr>
                      <td><strong>{{ c.title }}</strong><br /><small class="muted">/{{ c.slug }}</small></td>
                      <td>{{ c.categoryName }}</td>
                      <td>{{ c.duration }} · {{ c.deliveryMode }}</td>
                      <td class="tabular"><strong>₹ {{ c.publishedFee | number:'1.0-0' }}</strong></td>
                      <td>
                        <button type="button" class="pill-btn" [class.pill-btn--ok]="c.published" [class.pill-btn--soft]="!c.published" [disabled]="!canEditCourses()" (click)="toggleCoursePublished(c)">
                          {{ c.published ? 'Published' : 'Hidden' }}
                        </button>
                      </td>
                      <td>
                        @if (canEditCourses()) {
                          <div class="hd-left">
                            <button type="button" class="pill-btn pill-btn--soft" (click)="openEditCourseModal(c)">Edit</button>
                            <button type="button" class="pill-btn pill-btn--danger" (click)="removeCourse(c)">Delete</button>
                          </div>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <!-- MENTOR NOTES TAB -->
        @if (tab() === 'MENTOR_NOTES') {
          <section class="clean-card head-card">
            <div>
              <h1>Mentor Study Notes &amp; Resources</h1>
              <p class="muted">Notes added here appear immediately inside the Student Portal under <strong>Modules &amp; Resources</strong>.</p>
            </div>
          </section>

          <div class="split-2">
            <section class="clean-card pad-card">
              <h2 style="margin-bottom: 12px;">Add Study Note</h2>
              <form (ngSubmit)="saveMentorNote()" class="form-stack">
                <div class="f-row-2">
                  <div class="f-field">
                    <label>Module *</label>
                    <select name="nmMod" [(ngModel)]="noteForm.moduleName" class="sc-select">
                      <option value="Excel">Excel</option>
                      <option value="SQL">SQL</option>
                      <option value="Power BI">Power BI</option>
                      <option value="Python & AI">Python &amp; AI</option>
                      <option value="SAP ERP">SAP ERP</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Placement Prep">Placement Prep</option>
                    </select>
                  </div>
                  <div class="f-field">
                    <label>Course (Optional)</label>
                    <input name="nmCourse" [(ngModel)]="noteForm.courseTitle" class="sc-input" placeholder="e.g., Data Analytics" />
                  </div>
                </div>
                <div class="f-field">
                  <label>Note Title *</label>
                  <input name="nmTitle" [(ngModel)]="noteForm.title" class="sc-input" placeholder="e.g., Top 40 SQL Window Functions Cheat Sheet" required />
                </div>
                <div class="f-row-2">
                  <div class="f-field">
                    <label>Mentor Name</label>
                    <input name="nmMentor" [(ngModel)]="noteForm.mentorName" class="sc-input" placeholder="Leave blank for your name" />
                  </div>
                  <div class="f-field">
                    <label>Label / Read Time</label>
                    <input name="nmDur" [(ngModel)]="noteForm.durationLabel" class="sc-input" placeholder="e.g., 15 min read · PDF" />
                  </div>
                </div>
                <div class="f-field">
                  <label>Summary / Key Takeaways</label>
                  <textarea name="nmSum" [(ngModel)]="noteForm.summary" class="sc-textarea" rows="3" placeholder="Brief overview of formulas, steps, or datasets..."></textarea>
                </div>
                <div class="f-field">
                  <label>Resource Link (PDF / Drive / Notion)</label>
                  <input name="nmUrl" [(ngModel)]="noteForm.resourceUrl" class="sc-input" placeholder="https://..." />
                </div>
                <button type="submit" class="pill-btn pill-btn--primary" style="width: fit-content;">+ Publish Mentor Note</button>
              </form>
            </section>

            <section class="clean-card pad-card">
              <h2 style="margin-bottom: 12px;">Published Mentor Notes ({{ mentorNotes().length }})</h2>
              @if (mentorNotes().length === 0) {
                <div class="empty-box">No mentor notes added yet. Publish your first note on the left.</div>
              } @else {
                <div class="card-stack">
                  @for (n of mentorNotes(); track n.id) {
                    <div class="item-box">
                      <div class="sub-top">
                        <span class="soft-chip">{{ n.moduleName }} · {{ n.durationLabel || 'Study Note' }}</span>
                        <button type="button" class="pill-btn pill-btn--danger" (click)="removeMentorNote(n.id)">Delete</button>
                      </div>
                      <strong>{{ n.title }}</strong>
                      <small class="muted">By {{ n.mentorName }} @if (n.courseTitle) { · {{ n.courseTitle }} }</small>
                      @if (n.summary) { <p class="muted" style="font-size: 0.8rem;">{{ n.summary }}</p> }
                    </div>
                  }
                </div>
              }
            </section>
          </div>
        }

        <!-- APTITUDE BUILDER TAB -->
        @if (tab() === 'APTITUDE') {
          <section class="clean-card head-card">
            <div>
              <h1>Aptitude Papers &amp; Question Builder</h1>
              <p class="muted">Papers &amp; questions created here sync immediately to the Student Portal <strong>Aptitude Papers</strong> tab.</p>
            </div>
          </section>

          <div class="split-2">
            <section class="clean-card pad-card">
              <h2 style="margin-bottom: 12px;">1. Create Aptitude Paper</h2>
              <form (ngSubmit)="createPaper()" class="form-stack" style="margin-bottom: 18px;">
                <div class="f-field">
                  <label>Paper Title *</label>
                  <input name="apTitle" [(ngModel)]="paperForm.title" class="sc-input" placeholder="e.g., Power BI DAX & Data Modeling Screening" required />
                </div>
                <div class="f-row-2">
                  <div class="f-field">
                    <label>Category</label>
                    <select name="apCat" [(ngModel)]="paperForm.category" class="sc-select">
                      <option value="Quant & Logic">Quant &amp; Logic</option>
                      <option value="SQL & Analytics">SQL &amp; Analytics</option>
                      <option value="Verbal & HR">Verbal &amp; HR</option>
                      <option value="Finance & ERP">Finance &amp; ERP</option>
                    </select>
                  </div>
                  <div class="f-field">
                    <label>Duration (Mins)</label>
                    <input name="apDur" type="number" [(ngModel)]="paperForm.durationMinutes" class="sc-input" min="5" max="120" />
                  </div>
                </div>
                <div class="f-row-2">
                  <div class="f-field">
                    <label>Difficulty</label>
                    <select name="apDiff" [(ngModel)]="paperForm.difficulty" class="sc-select">
                      <option value="Beginner">Beginner</option>
                      <option value="Placement Level">Placement Level</option>
                      <option value="Interview Drill">Interview Drill</option>
                    </select>
                  </div>
                  <div class="f-field">
                    <label>Company / Target Tag</label>
                    <input name="apTag" [(ngModel)]="paperForm.companyTag" class="sc-input" placeholder="e.g., Deloitte / Analytics Drives" />
                  </div>
                </div>
                <button type="submit" class="pill-btn pill-btn--primary" style="width: fit-content;">+ Create Paper</button>
              </form>

              <h3 style="margin-bottom: 10px;">Existing Papers ({{ aptitudePapers().length }})</h3>
              @if (aptitudePapers().length === 0) {
                <p class="muted">No custom mentor aptitude papers yet.</p>
              } @else {
                <div class="card-stack">
                  @for (p of aptitudePapers(); track p.id) {
                    <div class="item-box" [class.selected-box]="selectedPaperId() === p.id" (click)="selectedPaperId.set(p.id)" style="cursor: pointer;">
                      <div class="sub-top">
                        <span class="soft-chip">{{ p.category }} · {{ p.questions.length }} Qs</span>
                        <button type="button" class="pill-btn pill-btn--danger" (click)="$event.stopPropagation(); removePaper(p.id)">Delete</button>
                      </div>
                      <strong>{{ p.title }}</strong>
                      <small class="muted">{{ p.durationMinutes }}m · {{ p.difficulty }} · Click to add questions</small>
                    </div>
                  }
                </div>
              }
            </section>

            <section class="clean-card pad-card">
              <h2 style="margin-bottom: 12px;">2. Add Question to Paper</h2>
              @if (aptitudePapers().length === 0) {
                <div class="empty-box">Create a paper on the left first, then add MCQ questions here.</div>
              } @else {
                <form (ngSubmit)="addQuestionToPaper()" class="form-stack">
                  <div class="f-field">
                    <label>Select Paper *</label>
                    <select name="qPaper" [ngModel]="selectedPaperId()" (ngModelChange)="selectedPaperId.set($event)" class="sc-select">
                      @for (p of aptitudePapers(); track p.id) {
                        <option [ngValue]="p.id">{{ p.title }} ({{ p.questions.length }} Qs)</option>
                      }
                    </select>
                  </div>
                  <div class="f-field">
                    <label>Question Text *</label>
                    <textarea name="qTxt" [(ngModel)]="questionForm.question" class="sc-textarea" rows="2" placeholder="Enter MCQ question..." required></textarea>
                  </div>
                  <div class="f-row-2">
                    <div class="f-field"><label>Option A *</label><input name="qA" [(ngModel)]="questionForm.optionA" class="sc-input" required /></div>
                    <div class="f-field"><label>Option B *</label><input name="qB" [(ngModel)]="questionForm.optionB" class="sc-input" required /></div>
                    <div class="f-field"><label>Option C *</label><input name="qC" [(ngModel)]="questionForm.optionC" class="sc-input" required /></div>
                    <div class="f-field"><label>Option D *</label><input name="qD" [(ngModel)]="questionForm.optionD" class="sc-input" required /></div>
                  </div>
                  <div class="f-row-2">
                    <div class="f-field">
                      <label>Correct Option</label>
                      <select name="qCorr" [(ngModel)]="questionForm.correctIndex" class="sc-select">
                        <option [ngValue]="0">Option A</option>
                        <option [ngValue]="1">Option B</option>
                        <option [ngValue]="2">Option C</option>
                        <option [ngValue]="3">Option D</option>
                      </select>
                    </div>
                    <div class="f-field">
                      <label>Explanation</label>
                      <input name="qExp" [(ngModel)]="questionForm.explanation" class="sc-input" placeholder="Why is this correct?" />
                    </div>
                  </div>
                  <button type="submit" class="pill-btn pill-btn--primary" style="width: fit-content;">+ Add Question to Paper</button>
                </form>

                @if (activePaperObj(); as ap) {
                  <div class="card-stack" style="margin-top: 18px;">
                    <strong>Questions in "{{ ap.title }}"</strong>
                    @for (q of ap.questions; track q.id; let qi = $index) {
                      <div class="item-box">
                        <strong>Q{{ qi + 1 }}. {{ q.question }}</strong>
                        <small class="muted">Answer: Option {{ ['A','B','C','D'][q.correctIndex] }}</small>
                      </div>
                    }
                  </div>
                }
              }
            </section>
          </div>
        }

        @if (tab() === 'BATCHES') {
          <section class="clean-card pad-card">
            <h2 style="margin-bottom: 12px;">Batches Schedule</h2>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Batch</th><th>Course</th><th>Schedule</th><th>Seats Left</th><th>Status</th></tr></thead>
                <tbody>
                  @for (b of batches(); track b.id) {
                    <tr>
                      <td><strong>{{ b.batchName }}</strong><br /><small class="muted">{{ b.batchCode }}</small></td>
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
          <section class="clean-card head-card">
            <div>
              <h1>Placed Students Showcase (CRUD &amp; Publish)</h1>
              <p class="muted">Manage placed students with photo, position, company name, company logo, and website visibility.</p>
            </div>
            <div class="hd-left">
              <div class="filter-pills">
                <button type="button" class="pill-btn" [class.pill-btn--primary]="placedFilter() === 'ALL'" [class.pill-btn--soft]="placedFilter() !== 'ALL'" (click)="placedFilter.set('ALL')">All ({{ placedStudents().length }})</button>
                <button type="button" class="pill-btn" [class.pill-btn--primary]="placedFilter() === 'PUBLISHED'" [class.pill-btn--soft]="placedFilter() !== 'PUBLISHED'" (click)="placedFilter.set('PUBLISHED')">Published</button>
                <button type="button" class="pill-btn" [class.pill-btn--primary]="placedFilter() === 'DRAFT'" [class.pill-btn--soft]="placedFilter() !== 'DRAFT'" (click)="placedFilter.set('DRAFT')">Unpublished</button>
              </div>
              <button type="button" class="pill-btn pill-btn--primary" (click)="openNewPlacedModal()">+ Add Placed Student</button>
            </div>
          </section>

          <section class="clean-card pad-card">
            @if (filteredPlacedStudents().length === 0) {
              <div class="empty-box">No placed student records match this filter.</div>
            } @else {
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student &amp; Photo</th>
                      <th>Position / Course</th>
                      <th>Company &amp; Logo</th>
                      <th>Visibility</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (ps of filteredPlacedStudents(); track ps.id) {
                      <tr>
                        <td>
                          <div class="ps-person">
                            @if (ps.studentPhotoUrl) {
                              <img [src]="ps.studentPhotoUrl" [alt]="ps.studentName" class="ps-photo" />
                            } @else {
                              <span class="ps-photo-fb">{{ ps.studentName.charAt(0) }}</span>
                            }
                            <div>
                              <strong>{{ ps.studentName }}</strong>
                              @if (ps.packageOffered) {
                                <small class="muted" style="display:block;">{{ ps.packageOffered }}</small>
                              }
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{{ ps.positionTitle }}</strong>
                          @if (ps.courseTitle) {
                            <small class="muted" style="display:block;">{{ ps.courseTitle }}</small>
                          }
                        </td>
                        <td>
                          <div class="ps-company">
                            @if (ps.companyLogoUrl) {
                              <img [src]="ps.companyLogoUrl" [alt]="ps.companyName" class="ps-logo" />
                            } @else {
                              <span class="ps-logo-fb">{{ ps.companyName.slice(0, 2).toUpperCase() }}</span>
                            }
                            <strong>{{ ps.companyName }}</strong>
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            class="pill-btn"
                            [class.pill-btn--ok]="ps.published"
                            [class.pill-btn--soft]="!ps.published"
                            (click)="togglePlacedPublished(ps)"
                          >
                            {{ ps.published ? 'Published ✓' : 'Unpublished' }}
                          </button>
                        </td>
                        <td>
                          <div class="hd-left">
                            <button type="button" class="pill-btn pill-btn--soft" (click)="openEditPlacedModal(ps)">Edit</button>
                            <button type="button" class="pill-btn pill-btn--danger" (click)="removePlacedStudent(ps)">Delete</button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </section>

          <section class="clean-card pad-card">
            <h2 style="margin-bottom: 12px;">Student Job Applications</h2>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>Company / Role</th><th>Status</th><th>Notes</th><th>Save</th></tr></thead>
                <tbody>
                  @for (app of applications(); track app.id) {
                    <tr>
                      <td><strong>{{ app.studentName || app.studentPhone }}</strong><br /><small class="muted">{{ app.studentEmail }}</small></td>
                      <td>{{ app.companyName }} — {{ app.roleTitle }}</td>
                      <td>
                        <select [(ngModel)]="app.status" class="sc-select">
                          <option value="APPLIED">APPLIED</option>
                          <option value="SHORTLISTED">SHORTLISTED</option>
                          <option value="INTERVIEWING">INTERVIEWING</option>
                          <option value="OFFERED">OFFERED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </td>
                      <td><input type="text" [(ngModel)]="app.notes" class="sc-input" /></td>
                      <td><button type="button" class="pill-btn pill-btn--soft" (click)="saveApplication(app)">Save</button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }
      </main>
    </div>

    <!-- COURSE CREATE / EDIT MODAL -->
    @if (showCourseModal()) {
      <div class="modal-backdrop" (click)="showCourseModal.set(false)">
        <div class="clean-modal clean-card" (click)="$event.stopPropagation()">
          <div class="sub-top">
            <span class="soft-chip">{{ editingCourseId() ? 'EDIT COURSE' : 'NEW COURSE' }}</span>
            <button type="button" class="close-x" (click)="showCourseModal.set(false)">✕</button>
          </div>
          <h2>{{ editingCourseId() ? 'Update Course Details' : 'Create New Course' }}</h2>

          <form (ngSubmit)="saveCourse()" class="form-stack">
            <div class="f-row-2">
              <div class="f-field">
                <label>Category *</label>
                <select name="cCat" [(ngModel)]="courseForm.categoryId" class="sc-select" required>
                  @for (cat of categories(); track cat.id) {
                    <option [ngValue]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div class="f-field">
                <label>Level *</label>
                <select name="cLvl" [(ngModel)]="courseForm.level" class="sc-select">
                  <option value="Beginner to Job-Ready">Beginner to Job-Ready</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>
            </div>

            <div class="f-field">
              <label>Course Title *</label>
              <input name="cTitle" [(ngModel)]="courseForm.title" (ngModelChange)="syncSlugIfNew($event)" class="sc-input" required />
            </div>

            @if (!editingCourseId()) {
              <div class="f-field">
                <label>URL Slug *</label>
                <input name="cSlug" [(ngModel)]="courseForm.slug" class="sc-input" required />
              </div>
            }

            <div class="f-row-3">
              <div class="f-field"><label>Duration *</label><input name="cDur" [(ngModel)]="courseForm.duration" class="sc-input" placeholder="4 Months" required /></div>
              <div class="f-field"><label>Delivery Mode *</label><input name="cMode" [(ngModel)]="courseForm.deliveryMode" class="sc-input" placeholder="Online & Offline" required /></div>
              <div class="f-field"><label>Fee (INR) *</label><input name="cFee" type="number" [(ngModel)]="courseForm.publishedFee" class="sc-input" required /></div>
            </div>

            <div class="f-field">
              <label>Short Description *</label>
              <input name="cShort" [(ngModel)]="courseForm.shortDescription" class="sc-input" required />
            </div>

            <div class="f-field">
              <label>Overview *</label>
              <textarea name="cOver" [(ngModel)]="courseForm.overview" class="sc-textarea" rows="2" required></textarea>
            </div>

            <div class="hd-left">
              <label class="chk-lbl"><input type="checkbox" name="cPop" [(ngModel)]="courseForm.popular" /> Popular</label>
              <label class="chk-lbl"><input type="checkbox" name="cPub" [(ngModel)]="courseForm.published" /> Published</label>
            </div>

            <button type="submit" class="pill-btn pill-btn--primary" style="justify-content: center; padding: 10px;">
              {{ editingCourseId() ? 'Save Course Changes' : 'Create Course' }}
            </button>
          </form>
        </div>
      </div>
    }

    <!-- PLACED STUDENT CREATE / EDIT MODAL -->
    @if (showPlacedModal()) {
      <div class="modal-backdrop" (click)="showPlacedModal.set(false)">
        <div class="clean-modal clean-card" (click)="$event.stopPropagation()">
          <div class="sub-top">
            <span class="soft-chip">{{ editingPlacedId() ? 'EDIT PLACED STUDENT' : 'ADD PLACED STUDENT' }}</span>
            <button type="button" class="close-x" (click)="showPlacedModal.set(false)">✕</button>
          </div>
          <h2>{{ editingPlacedId() ? 'Update Placed Student' : 'Add Placed Student' }}</h2>

          <form (ngSubmit)="savePlacedStudent()" class="form-stack">
            <div class="f-row-2">
              <div class="f-field">
                <label>Student Name *</label>
                <input name="psName" [(ngModel)]="placedForm.studentName" class="sc-input" placeholder="e.g., Ananya Gupta" required />
              </div>
              <div class="f-field">
                <label>Position / Job Role *</label>
                <input name="psRole" [(ngModel)]="placedForm.positionTitle" class="sc-input" placeholder="e.g., Business Data Analyst" required />
              </div>
            </div>

            <div class="f-row-3">
              <div class="f-field">
                <label>Company Name *</label>
                <input name="psComp" [(ngModel)]="placedForm.companyName" class="sc-input" placeholder="e.g., Deloitte" required />
              </div>
              <div class="f-field">
                <label>Course Completed</label>
                <input name="psCourse" [(ngModel)]="placedForm.courseTitle" class="sc-input" placeholder="Data Analytics" />
              </div>
              <div class="f-field">
                <label>Package (Optional)</label>
                <input name="psPkg" [(ngModel)]="placedForm.packageOffered" class="sc-input" placeholder="₹ 6.8 LPA" />
              </div>
            </div>

            <div class="f-row-2">
              <div class="f-field">
                <label>Student Photo (Upload or URL)</label>
                <div class="upload-row">
                  @if (placedForm.studentPhotoUrl) {
                    <img [src]="placedForm.studentPhotoUrl" alt="Student preview" class="ps-photo" />
                  }
                  <input type="file" accept="image/*" (change)="uploadPlacedMedia($event, 'photo')" />
                </div>
                <input name="psPhotoUrl" [(ngModel)]="placedForm.studentPhotoUrl" class="sc-input" placeholder="/uploads/placements/... or https://..." />
              </div>

              <div class="f-field">
                <label>Company Logo (Upload or URL)</label>
                <div class="upload-row">
                  @if (placedForm.companyLogoUrl) {
                    <img [src]="placedForm.companyLogoUrl" alt="Logo preview" class="ps-logo" />
                  }
                  <input type="file" accept="image/*" (change)="uploadPlacedMedia($event, 'logo')" />
                </div>
                <input name="psLogoUrl" [(ngModel)]="placedForm.companyLogoUrl" class="sc-input" placeholder="/uploads/placements/... or https://..." />
              </div>
            </div>

            <div class="f-field">
              <label>Short Quote / Achievement Note</label>
              <textarea name="psQuote" [(ngModel)]="placedForm.quote" class="sc-textarea" rows="2" placeholder="Optional student experience or offer highlight..."></textarea>
            </div>

            <div class="f-row-2">
              <div class="f-field">
                <label>Display Order</label>
                <input name="psOrder" type="number" [(ngModel)]="placedForm.displayOrder" class="sc-input" />
              </div>
              <div class="f-field" style="align-content: end;">
                <label class="chk-lbl"><input type="checkbox" name="psPub" [(ngModel)]="placedForm.published" /> Published on Website</label>
              </div>
            </div>

            <button type="submit" class="pill-btn pill-btn--primary" style="justify-content: center; padding: 10px;" [disabled]="uploadingMedia()">
              {{ uploadingMedia() ? 'Uploading image...' : (editingPlacedId() ? 'Save Changes' : 'Save Placed Student') }}
            </button>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    :host { display: block; background: #f8fafc; min-height: 100vh; color: #0f172a; font-family: 'Inter', sans-serif; }
    h1, h2, h3 { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; font-weight: 600; letter-spacing: -0.02em; margin: 0; color: #0f172a; }
    .tabular { font-variant-numeric: tabular-nums; }
    .muted { margin: 0; font-size: 0.83rem; color: #64748b; }

    .stf-header {
      position: fixed; top: 0; left: 0; right: 0; z-index: 450; height: 60px; padding: 0 22px;
      background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(10px);
      border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .hd-left, .hd-right { display: flex; align-items: center; gap: 10px; }
    .rail-btn {
      position: relative; width: 34px; height: 34px; border-radius: 9px; border: 1px solid #e2e8f0;
      background: #fff; color: #334155; cursor: pointer; font-weight: 600;
    }
    .hd-brand { display: flex; align-items: center; gap: 9px; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 1rem; color: #0f172a; }
    .hd-brand strong { color: #025ce0; font-weight: 700; }
    .top-search { display: flex; gap: 5px; }
    .top-search input { border: 1px solid #e2e8f0; border-radius: 999px; padding: 6px 12px; font-size: 0.8rem; width: 200px; font-family: inherit; }
    .top-search button { border: none; background: #eff6ff; color: #025ce0; padding: 6px 11px; border-radius: 999px; font-weight: 600; font-size: 0.78rem; cursor: pointer; }
    .notif-wrap { position: relative; }
    .notif-dot { position: absolute; top: -4px; right: -4px; background: #dc2626; color: #fff; font-size: 0.65rem; font-weight: 700; padding: 1px 5px; border-radius: 999px; }
    .notif-pop { position: absolute; right: 0; top: 42px; width: 290px; padding: 14px; box-shadow: 0 16px 36px rgba(15, 23, 42, 0.14); z-index: 500; display: grid; gap: 8px; }
    .pop-head, .sub-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .notif-item { border-top: 1px solid #f1f5f9; padding-top: 8px; cursor: pointer; display: grid; gap: 2px; }
    .notif-item small { color: #64748b; font-size: 0.74rem; }

    .hd-user { display: inline-flex; align-items: center; gap: 7px; border: 1px solid #e2e8f0; background: #fff; padding: 3px 10px 3px 4px; border-radius: 999px; }
    .hd-avatar { width: 26px; height: 26px; border-radius: 999px; background: linear-gradient(135deg, #04377f, #025ce0); color: #fff; font-size: 0.71rem; font-weight: 700; display: grid; place-items: center; }
    .hd-name { font-size: 0.79rem; font-weight: 500; color: #1e293b; }
    .hd-logout { border: none; background: transparent; color: #64748b; font-size: 0.79rem; font-weight: 500; cursor: pointer; font-family: inherit; }

    .stf-shell { display: grid; grid-template-columns: 232px minmax(0, 1fr); padding-top: 60px; min-height: 100vh; transition: grid-template-columns 0.22s ease; }
    .stf-shell.is-collapsed { grid-template-columns: 68px minmax(0, 1fr); }
    .stf-shell.is-collapsed:has(.stf-sidebar:hover) { grid-template-columns: 232px minmax(0, 1fr); }

    .stf-sidebar {
      position: sticky; top: 60px; height: calc(100vh - 60px); background: #fff;
      border-right: 1px solid #e2e8f0; padding: 14px 10px; display: flex; flex-direction: column; overflow-y: auto; scrollbar-width: none;
    }
    .stf-sidebar::-webkit-scrollbar { display: none; }
    .stf-sidebar.collapsed:not(:hover) .lbl, .stf-sidebar.collapsed:not(:hover) .sb-section-lbl, .stf-sidebar.collapsed:not(:hover) .nav-cnt { display: none; }
    .stf-sidebar.collapsed:not(:hover) .sb-menu button, .stf-sidebar.collapsed:not(:hover) .sb-ext { justify-content: center; padding: 10px; }

    .sb-section-lbl { font-size: 0.68rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: #94a3b8; padding: 12px 12px 4px; }
    .sb-menu { display: grid; gap: 3px; }
    .sb-menu button, .sb-ext {
      display: flex; align-items: center; gap: 10px; width: 100%; border: none; text-align: left;
      background: transparent; color: #475569; padding: 9px 12px; border-radius: 10px;
      font-family: inherit; font-size: 0.85rem; font-weight: 500; cursor: pointer; white-space: nowrap;
    }
    .sb-menu button:hover, .sb-ext:hover { background: #f1f5f9; color: #0f172a; }
    .sb-menu button.active { background: #eff6ff; color: #025ce0; font-weight: 600; }
    .nav-svg { width: 17px; height: 17px; flex-shrink: 0; }
    .nav-cnt { margin-left: auto; background: #fee2e2; color: #b91c1c; font-size: 0.68rem; font-weight: 700; padding: 1px 6px; border-radius: 999px; }
    .sb-bottom { margin-top: auto; padding-top: 10px; border-top: 1px solid #f1f5f9; }

    .stf-main { padding: 22px 26px 56px; display: grid; gap: 16px; align-content: start; min-width: 0; max-width: 1460px; width: 100%; }
    .clean-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; }
    .head-card { padding: 18px 22px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    .head-card h1 { font-size: 1.24rem; margin-bottom: 2px; }
    .pad-card { padding: 20px 22px; }
    .clean-search { border: 1px solid #e2e8f0; border-radius: 999px; padding: 7px 14px; font-size: 0.83rem; min-width: 210px; font-family: inherit; }

    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
    .kpi-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 13px; padding: 14px 16px; }
    .kpi-card span { display: block; font-size: 0.74rem; color: #64748b; font-weight: 600; margin-bottom: 4px; }
    .kpi-card strong { font-size: 1.45rem; color: #0f172a; font-family: 'Plus Jakarta Sans', sans-serif; }
    .kpi-card--blue { background: linear-gradient(135deg, #04377f, #025ce0); border-color: transparent; }
    .kpi-card--blue span, .kpi-card--blue strong { color: #fff; }

    .pill-btn {
      border: 1px solid transparent; border-radius: 9px; padding: 7px 13px; font-family: inherit;
      font-size: 0.79rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
    }
    .pill-btn--primary { background: linear-gradient(135deg, #04377f 0%, #025ce0 100%); color: #fff; }
    .pill-btn--soft { background: #eff6ff; color: #025ce0; }
    .pill-btn--ok { background: #ecfdf5; color: #059669; border-color: #a7f3d0; }
    .pill-btn--danger { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
    .soft-chip { font-size: 0.7rem; font-weight: 700; color: #025ce0; background: #eff6ff; padding: 3px 9px; border-radius: 999px; }
    .link-inline { border: none; background: none; color: #025ce0; font-size: 0.78rem; font-weight: 600; cursor: pointer; font-family: inherit; }

    .split-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: start; }
    .form-stack, .card-stack { display: grid; gap: 10px; }
    .f-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .f-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    .f-field { display: grid; gap: 4px; }
    .f-field label { font-size: 0.76rem; font-weight: 600; color: #475569; }
    .chk-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .item-box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; display: grid; gap: 4px; background: #fbfdff; }
    .selected-box { border-color: #025ce0; background: #eff6ff; }
    .filter-pills { display: flex; gap: 6px; flex-wrap: wrap; }
    .ps-person, .ps-company, .upload-row { display: flex; align-items: center; gap: 10px; }
    .ps-photo, .ps-photo-fb { width: 42px; height: 42px; border-radius: 999px; object-fit: cover; flex-shrink: 0; border: 1px solid #e2e8f0; }
    .ps-photo-fb { background: linear-gradient(135deg, #04377f, #025ce0); color: #fff; font-weight: 700; display: grid; place-items: center; font-size: 0.85rem; }
    .ps-logo, .ps-logo-fb { width: 36px; height: 36px; border-radius: 8px; object-fit: contain; background: #fff; border: 1px solid #e2e8f0; padding: 4px; flex-shrink: 0; }
    .ps-logo-fb { display: grid; place-items: center; font-size: 0.72rem; font-weight: 800; color: #025ce0; background: #eff6ff; }
    .upload-row input[type='file'] { font-size: 0.76rem; max-width: 100%; }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #f1f5f9; }
    th { font-size: 0.72rem; text-transform: uppercase; color: #64748b; }
    .empty-box { padding: 28px; text-align: center; color: #64748b; }

    .toast-stack { position: fixed; top: 72px; right: 20px; z-index: 900; display: grid; gap: 8px; }
    .toast-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 10px; font-size: 0.84rem; font-weight: 600; background: #0f172a; color: #fff; box-shadow: 0 12px 24px rgba(15, 23, 42, 0.25); }
    .toast-item[data-type='success'] { background: #059669; }
    .toast-item[data-type='error'] { background: #dc2626; }
    .toast-item button { border: none; background: none; color: #fff; cursor: pointer; font-weight: 800; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(3px); display: grid; place-items: center; padding: 16px; z-index: 600; }
    .clean-modal { width: min(580px, 100%); padding: 22px; display: grid; gap: 12px; max-height: 92vh; overflow-y: auto; }
    .close-x { border: none; background: #f1f5f9; width: 30px; height: 30px; border-radius: 999px; cursor: pointer; font-weight: 700; }

    @media (max-width: 960px) { .split-2, .f-row-2, .f-row-3 { grid-template-columns: 1fr; } .top-search { display: none; } }
    @media (max-width: 820px) {
      .stf-shell, .stf-shell.is-collapsed, .stf-shell.is-collapsed:has(.stf-sidebar:hover) { grid-template-columns: 1fr; }
      .stf-sidebar { position: static; height: auto; border-right: none; border-bottom: 1px solid #e2e8f0; }
      .sb-menu { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .stf-sidebar.collapsed:not(:hover) .lbl { display: inline; }
      .stf-main { padding: 16px 14px 48px; }
    }
  `]
})
export class StaffDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly crmApi = inject(CrmApiService);
  private readonly portalApi = inject(PortalApiService);
  readonly toast = inject(ToastService);

  readonly tab = signal<CrmTab>('OVERVIEW');
  readonly sidebarCollapsed = signal(false);
  readonly summary = signal<AdminDashboardSummary | null>(null);
  readonly analytics = signal<CrmAnalytics | null>(null);
  readonly counsellors = signal<CounsellorOption[]>([]);
  readonly reminders = signal<FollowUpItem[]>([]);
  readonly students = signal<AdminStudentItem[]>([]);
  readonly courses = signal<AdminCourseItem[]>([]);
  readonly categories = signal<CourseCategory[]>([]);
  readonly batches = signal<AdminBatchItem[]>([]);
  readonly applications = signal<AdminJobApplicationItem[]>([]);
  readonly placedStudents = signal<PlacedStudent[]>([]);
  readonly placedFilter = signal<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  readonly showPlacedModal = signal(false);
  readonly editingPlacedId = signal<number | null>(null);
  readonly uploadingMedia = signal(false);
  placedForm = {
    studentName: '',
    studentPhotoUrl: '',
    companyName: '',
    companyLogoUrl: '',
    positionTitle: '',
    courseTitle: '',
    packageOffered: '',
    quote: '',
    published: true,
    displayOrder: 0
  };

  // Mentor Notes & Aptitude State
  readonly mentorNotes = signal<MentorNoteItem[]>([]);
  readonly aptitudePapers = signal<MentorAptitudePaperItem[]>([]);
  readonly selectedPaperId = signal<number | null>(null);

  noteForm = { moduleName: 'SQL', courseTitle: '', title: '', mentorName: '', summary: '', resourceUrl: '', durationLabel: '15 min read' };
  paperForm = { title: '', category: 'SQL & Analytics', difficulty: 'Interview Drill', durationMinutes: 15, companyTag: 'SkillCure Hiring Drill' };
  questionForm = { question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctIndex: 0, explanation: '' };

  // Course CRUD State
  readonly showCourseModal = signal(false);
  readonly editingCourseId = signal<number | null>(null);
  courseFilter = '';
  courseForm = {
    categoryId: 1, title: '', slug: '', shortDescription: '', overview: '',
    duration: '4 Months', deliveryMode: 'Online & Offline (Noida)', level: 'Beginner to Job-Ready',
    publishedFee: 24999, popular: true, published: true
  };

  readonly showReminders = signal(false);
  readonly appliedSearch = signal('');
  topSearch = '';

  readonly isSuperAdmin = computed(() => this.auth.user()?.role === 'SUPER_ADMIN');
  readonly isAdmin = computed(() => ['SUPER_ADMIN', 'ADMIN'].includes(this.auth.user()?.role || ''));
  readonly isAdminOrManager = computed(() => ['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(this.auth.user()?.role || ''));
  readonly isCrmRole = computed(() => ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR'].includes(this.auth.user()?.role || ''));
  readonly canEditCourses = computed(() => ['SUPER_ADMIN', 'ADMIN', 'TRAINER'].includes(this.auth.user()?.role || ''));
  readonly reminderCount = computed(() => this.reminders().length);

  readonly activePaperObj = computed(() => this.aptitudePapers().find((p) => p.id === this.selectedPaperId()) ?? null);

  filteredCourses(): AdminCourseItem[] {
    const q = this.courseFilter.trim().toLowerCase();
    return q ? this.courses().filter((c) => `${c.title} ${c.categoryName} ${c.slug}`.toLowerCase().includes(q)) : this.courses();
  }

  filteredPlacedStudents(): PlacedStudent[] {
    const mode = this.placedFilter();
    const list = this.placedStudents();
    if (mode === 'PUBLISHED') return list.filter((p) => p.published);
    if (mode === 'DRAFT') return list.filter((p) => !p.published);
    return list;
  }

  ngOnInit(): void {
    this.portalApi.getAdminDashboard().subscribe({
      next: (s) => this.summary.set(s),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load dashboard overview.')
    });
    if (this.isCrmRole()) this.refreshCrmState();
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
    return name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? '').join('');
  }

  switchTab(next: CrmTab): void {
    this.tab.set(next);
    if (next === 'OVERVIEW' || next === 'REPORTS' || next === 'CAMPAIGNS') {
      if (this.isCrmRole()) this.loadAnalytics();
    }
    if (next === 'STUDENTS') this.portalApi.getStudents().subscribe((r) => this.students.set(r));
    if (next === 'COURSES') {
      this.portalApi.getCourses().subscribe((r) => this.courses.set(r));
      this.portalApi.getAdminCategories().subscribe((cats) => this.categories.set(cats));
    }
    if (next === 'MENTOR_NOTES') {
      this.portalApi.getMentorNotes().subscribe((r) => this.mentorNotes.set(r));
    }
    if (next === 'APTITUDE') {
      this.portalApi.getMentorAptitudePapers().subscribe((r) => {
        this.aptitudePapers.set(r);
        if (r.length > 0 && !this.selectedPaperId()) this.selectedPaperId.set(r[0].id);
      });
    }
    if (next === 'BATCHES') this.portalApi.getBatches().subscribe((r) => this.batches.set(r));
    if (next === 'PLACEMENTS') {
      this.portalApi.getPlacedStudents().subscribe({ next: (r) => this.placedStudents.set(r), error: () => {} });
      this.portalApi.getJobApplications().subscribe((r) => this.applications.set(r));
    }
  }

  runTopSearch(): void {
    this.appliedSearch.set(this.topSearch.trim());
    this.tab.set('ALL_LEADS');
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
              if (!seen.has(item.id)) { seen.add(item.id); merged.push(item); }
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

  // Course CRUD handlers
  openNewCourseModal(): void {
    this.editingCourseId.set(null);
    const defaultCat = this.categories()[0]?.id ?? 1;
    this.courseForm = {
      categoryId: defaultCat, title: '', slug: '', shortDescription: '', overview: '',
      duration: '4 Months', deliveryMode: 'Online & Offline (Noida)', level: 'Beginner to Job-Ready',
      publishedFee: 24999, popular: true, published: true
    };
    this.showCourseModal.set(true);
  }

  openEditCourseModal(c: AdminCourseItem): void {
    this.editingCourseId.set(c.id);
    this.courseForm = {
      categoryId: c.categoryId, title: c.title, slug: c.slug, shortDescription: c.shortDescription,
      overview: c.shortDescription, duration: c.duration, deliveryMode: c.deliveryMode,
      level: c.level, publishedFee: c.publishedFee, popular: c.popular, published: c.published
    };
    this.showCourseModal.set(true);
  }

  syncSlugIfNew(title: string): void {
    if (this.editingCourseId()) return;
    this.courseForm.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  saveCourse(): void {
    const id = this.editingCourseId();
    if (id) {
      this.portalApi.updateCourse(id, this.courseForm).subscribe({
        next: (updated) => {
          this.courses.update((list) => list.map((c) => (c.id === id ? updated : c)));
          this.showCourseModal.set(false);
          this.toast.success(`Updated course "${updated.title}".`);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to update course.')
      });
    } else {
      this.portalApi.createCourse(this.courseForm).subscribe({
        next: (created) => {
          this.courses.update((list) => [created, ...list]);
          this.showCourseModal.set(false);
          this.toast.success(`Created course "${created.title}".`);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to create course.')
      });
    }
  }

  removeCourse(c: AdminCourseItem): void {
    if (!confirm(`Delete "${c.title}" permanently?`)) return;
    this.portalApi.deleteCourse(c.id).subscribe({
      next: () => {
        this.courses.update((list) => list.filter((x) => x.id !== c.id));
        this.toast.success(`Deleted course "${c.title}".`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not delete course.')
    });
  }

  toggleCoursePublished(c: AdminCourseItem): void {
    this.portalApi.updateCourse(c.id, { published: !c.published }).subscribe({
      next: (u) => { c.published = u.published; this.toast.success(`Updated status for ${c.title}.`); },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update course.')
    });
  }

  // Mentor Notes handlers
  saveMentorNote(): void {
    if (!this.noteForm.title.trim()) return;
    this.portalApi.createMentorNote(this.noteForm).subscribe({
      next: (created) => {
        this.mentorNotes.update((list) => [created, ...list]);
        this.noteForm = { moduleName: this.noteForm.moduleName, courseTitle: '', title: '', mentorName: '', summary: '', resourceUrl: '', durationLabel: '15 min read' };
        this.toast.success('Mentor note published to Student Portal!');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to publish mentor note.')
    });
  }

  removeMentorNote(id: number): void {
    this.portalApi.deleteMentorNote(id).subscribe({
      next: () => { this.mentorNotes.update((list) => list.filter((n) => n.id !== id)); this.toast.success('Mentor note removed.'); },
      error: () => this.toast.error('Failed to delete mentor note.')
    });
  }

  // Mentor Aptitude handlers
  createPaper(): void {
    if (!this.paperForm.title.trim()) return;
    this.portalApi.createMentorAptitudePaper(this.paperForm).subscribe({
      next: (created) => {
        this.aptitudePapers.update((list) => [created, ...list]);
        this.selectedPaperId.set(created.id);
        this.paperForm.title = '';
        this.toast.success('Aptitude paper created! Now add MCQ questions.');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to create aptitude paper.')
    });
  }

  addQuestionToPaper(): void {
    const pid = this.selectedPaperId();
    if (!pid || !this.questionForm.question.trim()) return;
    this.portalApi.addAptitudeQuestion(pid, this.questionForm).subscribe({
      next: (updated) => {
        this.aptitudePapers.update((list) => list.map((p) => (p.id === pid ? updated : p)));
        this.questionForm = { question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctIndex: 0, explanation: '' };
        this.toast.success('Question added & synced to Student Portal!');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to add question.')
    });
  }

  removePaper(id: number): void {
    this.portalApi.deleteMentorAptitudePaper(id).subscribe({
      next: () => {
        this.aptitudePapers.update((list) => list.filter((p) => p.id !== id));
        if (this.selectedPaperId() === id) this.selectedPaperId.set(this.aptitudePapers()[0]?.id ?? null);
        this.toast.success('Aptitude paper deleted.');
      },
      error: () => this.toast.error('Failed to delete paper.')
    });
  }

  saveApplication(app: AdminJobApplicationItem): void {
    this.portalApi.updateJobApplication(app.id, { status: app.status, notes: app.notes ?? undefined }).subscribe({
      next: () => this.toast.success('Placement application updated.'),
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update application.')
    });
  }

  openNewPlacedModal(): void {
    this.editingPlacedId.set(null);
    this.placedForm = {
      studentName: '', studentPhotoUrl: '', companyName: '', companyLogoUrl: '',
      positionTitle: '', courseTitle: '', packageOffered: '', quote: '',
      published: true, displayOrder: this.placedStudents().length + 1
    };
    this.showPlacedModal.set(true);
  }

  openEditPlacedModal(ps: PlacedStudent): void {
    this.editingPlacedId.set(ps.id);
    this.placedForm = {
      studentName: ps.studentName,
      studentPhotoUrl: ps.studentPhotoUrl ?? '',
      companyName: ps.companyName,
      companyLogoUrl: ps.companyLogoUrl ?? '',
      positionTitle: ps.positionTitle,
      courseTitle: ps.courseTitle ?? '',
      packageOffered: ps.packageOffered ?? '',
      quote: ps.quote ?? '',
      published: ps.published,
      displayOrder: ps.displayOrder ?? 0
    };
    this.showPlacedModal.set(true);
  }

  uploadPlacedMedia(event: Event, target: 'photo' | 'logo'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingMedia.set(true);
    this.portalApi.uploadPlacementMedia(file).subscribe({
      next: (res) => {
        if (target === 'photo') this.placedForm.studentPhotoUrl = res.url;
        else this.placedForm.companyLogoUrl = res.url;
        this.uploadingMedia.set(false);
        this.toast.success(`${target === 'photo' ? 'Student photo' : 'Company logo'} uploaded.`);
      },
      error: (err) => {
        this.uploadingMedia.set(false);
        this.toast.error(err?.error?.message || 'Failed to upload image.');
      }
    });
  }

  savePlacedStudent(): void {
    if (!this.placedForm.studentName.trim() || !this.placedForm.companyName.trim() || !this.placedForm.positionTitle.trim()) return;
    const id = this.editingPlacedId();
    const payload = { ...this.placedForm };
    if (id) {
      this.portalApi.updatePlacedStudent(id, payload).subscribe({
        next: (updated) => {
          this.placedStudents.update((list) => list.map((p) => (p.id === id ? updated : p)));
          this.showPlacedModal.set(false);
          this.toast.success(`Updated placed student ${updated.studentName}.`);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to update placed student.')
      });
    } else {
      this.portalApi.createPlacedStudent(payload).subscribe({
        next: (created) => {
          this.placedStudents.update((list) => [created, ...list]);
          this.showPlacedModal.set(false);
          this.toast.success(`Added placed student ${created.studentName}.`);
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to add placed student.')
      });
    }
  }

  togglePlacedPublished(ps: PlacedStudent): void {
    const next = !ps.published;
    this.portalApi.togglePlacedStudentPublish(ps.id, next).subscribe({
      next: (updated) => {
        this.placedStudents.update((list) => list.map((p) => (p.id === ps.id ? updated : p)));
        this.toast.success(`${updated.studentName} is now ${updated.published ? 'Published' : 'Unpublished'}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to toggle visibility.')
    });
  }

  removePlacedStudent(ps: PlacedStudent): void {
    if (!confirm(`Delete placed student record for "${ps.studentName}"?`)) return;
    this.portalApi.deletePlacedStudent(ps.id).subscribe({
      next: () => {
        this.placedStudents.update((list) => list.filter((p) => p.id !== ps.id));
        this.toast.success(`Deleted record for ${ps.studentName}.`);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to delete record.')
    });
  }
}

function switchTitle(tab: CrmTab): string {
  switch (tab) {
    case 'OVERVIEW': return 'Staff & Mentor Overview';
    case 'ALL_LEADS': return 'All Leads & Course Interests';
    case 'MY_LEADS': return 'My Assigned Leads';
    case 'FOLLOW_UPS': return 'Follow-up Manager';
    case 'CAMPAIGNS': return 'Meta Ad Campaigns';
    case 'ASSIGNMENT': return 'Lead Assignment & Routing';
    case 'STAFF': return 'Staff & Role Management';
    case 'REPORTS': return 'Analytics & Reports';
    case 'SETTINGS': return 'Meta Integration Settings';
    case 'STUDENTS': return 'Registered Students';
    case 'COURSES': return 'Courses Catalog (CRUD)';
    case 'MENTOR_NOTES': return 'Mentor Study Notes';
    case 'APTITUDE': return 'Aptitude Papers & Questions';
    case 'BATCHES': return 'Batches Schedule';
    case 'PLACEMENTS': return 'Placements & Hiring Drives';
  }
}
