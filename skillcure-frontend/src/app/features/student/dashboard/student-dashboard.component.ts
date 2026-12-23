import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PortalApiService } from '../../../core/services/portal-api.service';
import {
  AptitudePaper,
  COACHING_PRACTICES,
  COURSE_TUITION_MAP,
  DEMO_APTITUDE_PAPERS,
  DEMO_CAPSTONES,
  DEMO_RECORDINGS,
  DEMO_SUPPORT_TICKETS,
  StudentCapstoneItem,
  StudentRecordingItem,
  StudentSupportTicket
} from '../../../core/data/fallback-student-data';
import { StudentDashboardData } from '../../../shared/models/auth.models';

type PortalTab =
  | 'LEARNING'
  | 'COURSES'
  | 'APTITUDE'
  | 'COACHING'
  | 'LIBRARY'
  | 'PROJECTS'
  | 'JOBS'
  | 'SUPPORT'
  | 'PROFILE';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="student-portal" [class.portal-collapsed]="sidebarCollapsed()">
      <!-- COLLAPSIBLE + HOVER-EXPAND SIDEBAR -->
      <aside class="portal-sidebar" [class.is-collapsed]="sidebarCollapsed()">
        <a routerLink="/" class="sidebar-brand" title="SkillCure Academy">
          <span class="sb-logo-wrap">
            <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="26" height="26" />
          </span>
          <span class="nav-label sb-brand-title">SkillCure Academy</span>
        </a>
        <div class="sidebar-top">
          <div class="sidebar-user">
            <div class="avatar">{{ initials() }}</div>
            <div class="user-meta">
              <strong>{{ data()?.profile?.fullName || 'Student' }}</strong>
              <span>{{ data()?.profile?.phone || data()?.profile?.email }}</span>
            </div>
          </div>
          <button
            type="button"
            class="collapse-btn"
            (click)="sidebarCollapsed.set(!sidebarCollapsed())"
            [title]="sidebarCollapsed() ? 'Pin Sidebar Open' : 'Collapse Sidebar (Hover to Show)'"
            [attr.aria-label]="sidebarCollapsed() ? 'Pin Sidebar Open' : 'Collapse Sidebar'"
          >
            {{ sidebarCollapsed() ? '📌' : '◀' }}
          </button>
        </div>

        <nav class="sidebar-nav" aria-label="Student workspace sections">
          <button type="button" [class.active]="tab() === 'LEARNING'" (click)="tab.set('LEARNING')" title="My Learning">
            <span class="nav-ico" aria-hidden="true">📚</span>
            <span class="nav-label">My Learning</span>
          </button>
          <button type="button" [class.active]="tab() === 'COURSES'" (click)="tab.set('COURSES')" title="Purchase & Explore Courses">
            <span class="nav-ico" aria-hidden="true">🛒</span>
            <span class="nav-label">Buy &amp; Enroll Courses</span>
          </button>
          <button type="button" [class.active]="tab() === 'APTITUDE'" (click)="tab.set('APTITUDE')" title="Aptitude Test Papers">
            <span class="nav-ico" aria-hidden="true">📝</span>
            <span class="nav-label">Aptitude Papers</span>
            <span class="nav-count">{{ papers().length }}</span>
          </button>
          <button type="button" [class.active]="tab() === 'COACHING'" (click)="tab.set('COACHING')" title="What We Do in Coaching">
            <span class="nav-ico" aria-hidden="true">🏫</span>
            <span class="nav-label">Our Coaching Method</span>
          </button>
          <button type="button" [class.active]="tab() === 'LIBRARY'" (click)="tab.set('LIBRARY')" title="Recordings & Notes">
            <span class="nav-ico" aria-hidden="true">🎥</span>
            <span class="nav-label">Recordings &amp; Notes</span>
            <span class="nav-count">{{ watchedCount() }}/{{ recordings().length }}</span>
          </button>
          <button type="button" [class.active]="tab() === 'PROJECTS'" (click)="tab.set('PROJECTS')" title="Capstones & Cert">
            <span class="nav-ico" aria-hidden="true">🛠️</span>
            <span class="nav-label">Capstones &amp; Cert</span>
          </button>
          <button type="button" [class.active]="tab() === 'JOBS'" (click)="tab.set('JOBS')" title="Placement Drives">
            <span class="nav-ico" aria-hidden="true">💼</span>
            <span class="nav-label">Placement Drives</span>
          </button>
          <button type="button" [class.active]="tab() === 'SUPPORT'" (click)="tab.set('SUPPORT')" title="Backup & Mentor Desk">
            <span class="nav-ico" aria-hidden="true">💬</span>
            <span class="nav-label">Backup &amp; Mentor Desk</span>
          </button>
          <button type="button" [class.active]="tab() === 'PROFILE'" (click)="tab.set('PROFILE')" title="My Profile">
            <span class="nav-ico" aria-hidden="true">👤</span>
            <span class="nav-label">My Profile</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <a routerLink="/" class="site-link-btn" title="Public Website">
            <span aria-hidden="true">🌐</span><span class="nav-label">Public Website</span>
          </a>
          <a routerLink="/student/onboarding" class="edit-profile-btn" title="Edit Profile">
            <span aria-hidden="true">⚙️</span><span class="nav-label">Edit Onboarding</span>
          </a>
          <button type="button" class="logout-btn" (click)="auth.logout('/login')" title="Sign Out">
            <span aria-hidden="true">⎋</span><span class="nav-label">Sign Out</span>
          </button>
        </div>
      </aside>

      <section class="portal-main">
        <!-- TOP INTERACTIVE QUICK BAR -->
        <div class="top-utility-bar">
          <div class="util-left">
            <button
              type="button"
              class="util-toggle-btn"
              (click)="sidebarCollapsed.set(!sidebarCollapsed())"
            >
              {{ sidebarCollapsed() ? '☰ Show Sidebar' : '◀ Compact Sidebar' }}
            </button>
            <span class="util-crumb">Student Portal / <strong>{{ activeTabLabel() }}</strong></span>
          </div>
          <div class="util-actions">
            <button type="button" class="util-chip util-chip--amber" (click)="tab.set('COURSES')">
              🛒 Buy Course
            </button>
            <button type="button" class="util-chip" (click)="tab.set('APTITUDE')">
              📝 Take Aptitude Paper
            </button>
            <button type="button" class="util-chip" (click)="tab.set('COACHING')">
              🏫 What We Do
            </button>
          </div>
        </div>

        @if (auth.isDemoStudent()) {
          <div class="demo-bar">
            <div>
              <strong>Interactive Demo Student Workspace</strong>
              <span>You can explore Aptitude Papers, Recordings &amp; Coaching insights. Sign in via real Student OTP to complete live purchases &amp; sync records.</span>
            </div>
            <button type="button" class="demo-switch-btn" (click)="auth.logout('/login')">
              Sign In with Student OTP →
            </button>
          </div>
        }

        @if (loading()) {
          <div class="loading-card">Loading your student workspace...</div>
        } @else {
          @if (data(); as d) {
          <header class="welcome-banner">
            <div>
              <span class="pill">SkillCure Student Workspace</span>
              <h1>Welcome back, {{ d.profile.fullName || 'Learner' }}</h1>
              <p>
                Track {{ d.profile.careerTrack || d.profile.interestedCourseTitle || 'your career roadmap' }},
                unlock paid cohorts, practice aptitude papers, and prepare for hiring drives.
              </p>
            </div>
            <div class="completion-box">
              <div class="completion-head">
                <span>Placement Readiness</span>
                <strong>{{ d.stats.profileCompletionPercent }}%</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill progress-fill--amber" [style.width.%]="d.stats.profileCompletionPercent"></div>
              </div>
            </div>
          </header>

          @if (bannerMessage()) {
            <div class="toast-ok" role="status">{{ bannerMessage() }}</div>
          }

          <div class="kpi-grid">
            <div class="kpi-card">
              <span>Enrolled Courses</span>
              <strong>{{ d.stats.enrolledCoursesCount }}</strong>
            </div>
            <div class="kpi-card">
              <span>Curriculum Progress</span>
              <strong>{{ d.stats.averageProgressPercent }}%</strong>
            </div>
            <div class="kpi-card">
              <span>Aptitude Best Score</span>
              <strong>{{ bestAptitudeScore() !== null ? bestAptitudeScore() + '%' : 'Not Attempted' }}</strong>
            </div>
            <div class="kpi-card">
              <span>Drive Applications</span>
              <strong>{{ d.stats.jobApplicationsCount }}</strong>
            </div>
          </div>

          <!-- 1. MY LEARNING -->
          @if (tab() === 'LEARNING') {
            <div class="panel next-class-panel">
              <div>
                <span class="tag">UP NEXT · TODAY 7:00 PM IST</span>
                <h2>Live Session: Power BI DAX Time Intelligence &amp; AI Insights</h2>
                <p class="meta">Mentor: Akhilendra Chouhan · Noida Sector 2 Lab + Live Zoom Hybrid</p>
              </div>
              <div class="next-class-actions">
                <button type="button" class="sc-btn sc-btn--accent" (click)="tab.set('APTITUDE')">
                  Practice Aptitude Paper →
                </button>
                <button type="button" class="sc-btn sc-btn--outline" (click)="tab.set('COURSES')">
                  Buy Another Course
                </button>
              </div>
            </div>

            <div class="panel">
              <div class="panel-head">
                <h2>My Enrolled Courses &amp; Batches</h2>
                <button type="button" class="link-action" (click)="tab.set('COURSES')">+ Purchase / Enroll Course</button>
              </div>
              @if (d.enrollments.length === 0) {
                <div class="empty-state">
                  <p>You haven't unlocked any course cohort yet.</p>
                  <button type="button" class="sc-btn sc-btn--primary" (click)="tab.set('COURSES')">
                    Purchase &amp; Unlock First Course
                  </button>
                </div>
              } @else {
                <div class="card-grid">
                  @for (enr of d.enrollments; track enr.id) {
                    <article class="learning-card">
                      <div class="card-top">
                        <span class="tag">{{ enr.categoryName }}</span>
                        <span class="status-pill status-pill--green">{{ enr.enrollmentStatus }}</span>
                      </div>
                      <h3>{{ enr.courseTitle }}</h3>
                      <p class="meta">{{ enr.deliveryMode }} • {{ enr.duration }}</p>

                      @if (enr.batchName) {
                        <div class="batch-box">
                          <strong>{{ enr.batchName }} ({{ enr.batchCode }})</strong>
                          <span>{{ enr.scheduleText }}</span>
                          @if (enr.trainerName) {
                            <small>Mentor: {{ enr.trainerName }}</small>
                          }
                        </div>
                      }

                      <div class="meters">
                        <div>
                          <div class="meter-label">
                            <span>Curriculum Progress</span>
                            <strong>{{ enr.progressPercent }}%</strong>
                          </div>
                          <div class="progress-track">
                            <div class="progress-fill" [style.width.%]="enr.progressPercent"></div>
                          </div>
                        </div>
                        <div>
                          <div class="meter-label">
                            <span>Attendance</span>
                            <strong>{{ enr.attendancePercent }}%</strong>
                          </div>
                          <div class="progress-track">
                            <div class="progress-fill progress-fill--green" [style.width.%]="enr.attendancePercent"></div>
                          </div>
                        </div>
                      </div>
                    </article>
                  }
                </div>
              }
            </div>

            <div class="panel">
              <h2>Upcoming Live &amp; Backup Batches</h2>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Batch</th>
                      <th>Course</th>
                      <th>Schedule</th>
                      <th>Mode</th>
                      <th>Seats Left</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (b of d.upcomingBatches; track b.id) {
                      <tr>
                        <td><strong>{{ b.batchName }}</strong><br /><small>{{ b.batchCode }}</small></td>
                        <td>{{ b.courseTitle }}</td>
                        <td>{{ b.scheduleText }} ({{ b.startDate }})</td>
                        <td>{{ b.deliveryMode }}</td>
                        <td>{{ b.seatsRemaining }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- 2. PURCHASE & ENROLL COURSES (LOGGED-IN UNLOCKED STUDIO) -->
          @if (tab() === 'COURSES') {
            <div class="panel checkout-intro">
              <div>
                <span class="tag">STUDENT STORE · LOGIN VERIFIED ACCESS</span>
                <h2>Purchase &amp; Unlock Career Cohorts</h2>
                <p class="meta">Course purchase is available exclusively for signed-in students with instant 0% EMI or 10% one-time scholarship savings.</p>
              </div>
              <span class="unlocked-pill">✓ Student Checkout Unlocked</span>
            </div>

            <div class="panel">
              <div class="card-grid">
                @for (c of d.recommendedCourses; track c.id) {
                  <article class="learning-card course-buy-card">
                    <div class="card-top">
                      <span class="tag">{{ c.categoryName }}</span>
                      <span class="meta">{{ c.level }}</span>
                    </div>
                    <h3>{{ c.title }}</h3>
                    <p class="meta">{{ c.duration }} • {{ c.deliveryMode }}</p>
                    <p class="desc">{{ c.shortDescription }}</p>

                    <div class="price-box">
                      <div>
                        <small>Cohort Tuition</small>
                        <strong>₹ {{ courseFee(c.slug, c.publishedFee) | number:'1.0-0' }}</strong>
                      </div>
                      <div>
                        <small>0% EMI Plan</small>
                        <span>₹ {{ courseEmi(c.slug, c.publishedFee) | number:'1.0-0' }}/mo</span>
                      </div>
                    </div>

                    <div class="course-actions">
                      <button
                        type="button"
                        class="sc-btn sc-btn--primary"
                        [disabled]="busyId() === c.id || isEnrolled(c.id)"
                        (click)="openPurchaseDrawer(c)"
                      >
                        {{ isEnrolled(c.id) ? '✓ Purchased & Active' : 'Purchase Course →' }}
                      </button>
                      <a [routerLink]="['/courses', c.slug]" class="link-action">Syllabus</a>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          <!-- 3. INTERACTIVE APTITUDE PAPERS -->
          @if (tab() === 'APTITUDE') {
            @if (!activePaper()) {
              <div class="panel">
                <div class="panel-head">
                  <div>
                    <h2>Placement Aptitude &amp; Technical Screening Papers</h2>
                    <p class="meta">Practice timed Quant, SQL, Power BI, and HR screening sets modeled on real NCR partner drives.</p>
                  </div>
                </div>

                <div class="card-grid">
                  @for (p of papers(); track p.id) {
                    <article class="learning-card paper-card">
                      <div class="card-top">
                        <span class="tag">{{ p.category }}</span>
                        <span class="status-pill">{{ p.durationMinutes }} Mins · {{ p.questions.length }} Qs</span>
                      </div>
                      <h3>{{ p.title }}</h3>
                      <p class="meta">{{ p.companyTag }} · {{ p.difficulty }}</p>

                      @if (paperScores()[p.id] !== undefined) {
                        <div class="score-pill">Best Score: {{ paperScores()[p.id] }}%</div>
                      }

                      <div class="course-actions">
                        <button type="button" class="sc-btn sc-btn--primary" (click)="startPaper(p)">
                          {{ paperScores()[p.id] !== undefined ? 'Retake Paper →' : 'Start Test Paper →' }}
                        </button>
                      </div>
                    </article>
                  }
                </div>
              </div>
            } @else {
              @let paper = activePaper()!;
              <div class="panel quiz-shell">
                <div class="quiz-head">
                  <div>
                    <span class="tag">{{ paper.category }} · {{ paper.companyTag }}</span>
                    <h2>{{ paper.title }}</h2>
                  </div>
                  <button type="button" class="sc-btn sc-btn--outline mini-btn" (click)="activePaper.set(null)">
                    ← All Papers
                  </button>
                </div>

                @if (!paperSubmitted()) {
                  <div class="quiz-questions">
                    @for (q of paper.questions; track q.id; let qi = $index) {
                      <div class="q-block">
                        <strong>Q{{ qi + 1 }}. {{ q.question }}</strong>
                        <div class="q-options">
                          @for (opt of q.options; track opt; let oi = $index) {
                            <button
                              type="button"
                              class="q-opt"
                              [class.selected]="selectedAnswers()[q.id] === oi"
                              (click)="selectAnswer(q.id, oi)"
                            >
                              <span class="opt-key">{{ optionLetter(oi) }}</span>
                              <span>{{ opt }}</span>
                            </button>
                          }
                        </div>
                      </div>
                    }
                  </div>
                  <div class="quiz-foot">
                    <span>Answered {{ answeredCount() }} of {{ paper.questions.length }} questions</span>
                    <button type="button" class="sc-btn sc-btn--accent" (click)="submitPaper()">
                      Submit Aptitude Paper →
                    </button>
                  </div>
                } @else {
                  <div class="result-banner">
                    <div>
                      <span class="tag">SCORECARD SUMMARY</span>
                      <h3>You scored {{ lastResultScore() }}% ({{ lastCorrectCount() }}/{{ paper.questions.length }} Correct)</h3>
                      <p>{{ lastResultScore() >= 70 ? 'Placement Ready! Strong accuracy for hiring drives.' : 'Review the step-by-step explanations below and retake to hit 70%+.' }}</p>
                    </div>
                    <button type="button" class="sc-btn sc-btn--primary" (click)="startPaper(paper)">Retake Paper</button>
                  </div>

                  <div class="review-list">
                    @for (q of paper.questions; track q.id; let qi = $index) {
                      <div class="review-item" [class.correct]="selectedAnswers()[q.id] === q.correctIndex">
                        <strong>Q{{ qi + 1 }}. {{ q.question }}</strong>
                        <p class="ans-line">
                          Correct Answer: <strong>{{ optionLetter(q.correctIndex) }}. {{ q.options[q.correctIndex] }}</strong>
                        </p>
                        <small>{{ q.explanation }}</small>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          }

          <!-- 4. WHAT WE DO IN OUR COACHING -->
          @if (tab() === 'COACHING') {
            <div class="panel coaching-hero-panel">
              <div>
                <span class="pill">INSIDE SKILLCURE ACADEMY NOIDA &amp; ONLINE</span>
                <h2>What We Do in Our Coaching to Turn Learners into Job-Ready Pros</h2>
                <p>Our 6-pillar training engine goes beyond lectures—combining daily tool labs, Saturday capstone presentations, aptitude papers, and direct partner hiring drives.</p>
              </div>
              <button type="button" class="sc-btn sc-btn--accent" (click)="tab.set('SUPPORT')">
                Book 1-on-1 Mentor Session →
              </button>
            </div>

            <div class="coaching-grid">
              @for (item of coachingPractices; track item.step) {
                <article class="panel coaching-card">
                  <div class="card-top">
                    <span class="coach-ico" aria-hidden="true">{{ item.icon }}</span>
                    <span class="tag">{{ item.badge }}</span>
                  </div>
                  <h3>{{ item.step }}. {{ item.title }}</h3>
                  <p class="desc">{{ item.description }}</p>
                  <div class="coach-foot">✓ {{ item.highlight }}</div>
                </article>
              }
            </div>

            <div class="panel">
              <h2>Your Weekly SkillCure Coaching Rhythm</h2>
              <div class="rhythm-grid">
                <div class="rhythm-step">
                  <span class="r-day">MON – THU</span>
                  <strong>2-Hr Live Practical Labs</strong>
                  <small>Build real dashboards, queries &amp; campaigns step by step</small>
                </div>
                <div class="rhythm-step">
                  <span class="r-day">FRIDAY</span>
                  <strong>Code &amp; Doubt Clinics</strong>
                  <small>1-on-1 bug fixes, DAX modeling &amp; repeat backup labs</small>
                </div>
                <div class="rhythm-step">
                  <span class="r-day">SATURDAY</span>
                  <strong>Presentations &amp; Aptitude</strong>
                  <small>Stage storytelling + timed placement test papers</small>
                </div>
                <div class="rhythm-step">
                  <span class="r-day">MONTHLY</span>
                  <strong>NCR Hiring Drives</strong>
                  <small>45–60+ curated partner openings &amp; mock HR panels</small>
                </div>
              </div>
            </div>
          }

          <!-- 5. RECORDINGS & STUDY NOTES LIBRARY -->
          @if (tab() === 'LIBRARY') {
            <div class="panel">
              <div class="panel-head">
                <div>
                  <h2>Class Recordings &amp; Study Material (1-Year Backup)</h2>
                  <p class="meta">Completed {{ watchedCount() }} of {{ recordings().length }} recorded modules</p>
                </div>
                <div class="filter-chips">
                  @for (mod of recordingModules; track mod) {
                    <button
                      type="button"
                      class="f-chip"
                      [class.active]="selectedRecordingModule() === mod"
                      (click)="selectedRecordingModule.set(mod)"
                    >
                      {{ mod }}
                    </button>
                  }
                </div>
              </div>

              <div class="rec-list">
                @for (rec of filteredRecordings(); track rec.id) {
                  <article class="rec-card" [class.rec-watched]="rec.watched">
                    <div class="rec-main">
                      <div class="rec-badges">
                        <span class="tag">{{ rec.module }}</span>
                        <span class="meta">⏱ {{ rec.duration }} · {{ rec.recordedOn }}</span>
                      </div>
                      <h3>{{ rec.title }}</h3>
                      <p class="meta">Mentor: {{ rec.mentor }} · 📄 Includes: {{ rec.notesTitle }}</p>
                    </div>
                    <div class="rec-actions">
                      <button
                        type="button"
                        class="watch-toggle"
                        [class.done]="rec.watched"
                        (click)="toggleRecordingWatched(rec.id)"
                      >
                        {{ rec.watched ? '✓ Watched' : 'Mark Watched' }}
                      </button>
                      <button type="button" class="sc-btn sc-btn--primary mini-btn" (click)="bannerMessage.set('Opened study notes for: ' + rec.title)">
                        Download Notes ↓
                      </button>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          <!-- 6. CAPSTONE PORTFOLIO & MOCK PANEL TRACKER -->
          @if (tab() === 'PROJECTS') {
            <div class="panel cert-ready-card">
              <div>
                <span class="tag">VERIFIED CERTIFICATION PROGRESS</span>
                <h2>Capstones Completed: {{ completedCapstonesCount() }} / {{ capstones().length }}</h2>
                <p class="meta">Complete capstones and submit your GitHub / Power BI links for mentor review to unlock your certificate.</p>
              </div>
              <a routerLink="/certificate" class="sc-btn sc-btn--outline">Certificate Verification →</a>
            </div>

            <div class="panel">
              <h2>Portfolio Projects &amp; Mentor Feedback</h2>
              <div class="card-grid">
                @for (proj of capstones(); track proj.id) {
                  <article class="learning-card">
                    <div class="card-top">
                      <span class="tag">{{ proj.tools }}</span>
                      <span class="status-pill" [class.status-pill--green]="proj.status === 'COMPLETED'">
                        {{ proj.status }}
                      </span>
                    </div>
                    <h3>{{ proj.title }}</h3>
                    <p class="desc"><strong>Mentor Note:</strong> {{ proj.mentorFeedback }}</p>

                    @if (proj.status === 'COMPLETED' && proj.submissionUrl) {
                      <div class="submitted-link">Submitted: {{ proj.submissionUrl }}</div>
                    } @else {
                      <div class="proj-submit-row">
                        <input
                          type="url"
                          placeholder="Paste GitHub / Power BI link..."
                          [value]="projectLinks()[proj.id] || ''"
                          (input)="setProjectLink(proj.id, $any($event.target).value)"
                        />
                        <button type="button" class="sc-btn sc-btn--primary mini-btn" (click)="submitCapstone(proj.id)">
                          Submit
                        </button>
                      </div>
                    }
                  </article>
                }
              </div>
            </div>
          }

          <!-- 7. PLACEMENT DRIVES -->
          @if (tab() === 'JOBS') {
            <div class="panel">
              <div class="panel-head">
                <h2>Hiring Drives &amp; Placement Portal</h2>
                <div class="filter-chips">
                  <button type="button" class="f-chip" [class.active]="jobFilter() === 'ALL'" (click)="jobFilter.set('ALL')">All</button>
                  <button type="button" class="f-chip" [class.active]="jobFilter() === 'APPLIED'" (click)="jobFilter.set('APPLIED')">Applied</button>
                  <button type="button" class="f-chip" [class.active]="jobFilter() === 'OPEN'" (click)="jobFilter.set('OPEN')">Open</button>
                </div>
              </div>
              <div class="card-grid">
                @for (job of filteredJobs(); track job.jobId) {
                  <article class="job-card">
                    <div class="card-top">
                      <span class="tag">{{ job.companyName }}</span>
                      @if (job.applied) {
                        <span class="status-pill status-pill--green">{{ job.applicationStatus }}</span>
                      }
                    </div>
                    <h3>{{ job.roleTitle }}</h3>
                    <p class="meta">{{ job.location }} • {{ job.ctcRange || 'Competitive CTC' }}</p>
                    @if (job.eligibility) {
                      <p class="elig">Eligibility: {{ job.eligibility }}</p>
                    }
                    @if (job.driveDate) {
                      <p class="elig">Drive Date: {{ job.driveDate }}</p>
                    }
                    <div class="job-actions">
                      <button
                        type="button"
                        class="sc-btn sc-btn--primary"
                        [disabled]="job.applied || busyId() === job.jobId"
                        (click)="applyJob(job.jobId)"
                      >
                        {{ job.applied ? 'Applied (' + job.applicationStatus + ')' : 'Apply Now →' }}
                      </button>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          <!-- 8. BACKUP & MENTOR DOUBT DESK -->
          @if (tab() === 'SUPPORT') {
            <div class="support-grid">
              <div class="panel">
                <h2>Request Backup Class or 1-on-1 Mentor Doubt</h2>
                <p class="meta" style="margin-bottom: 14px;">Missed a session or stuck on a project query? Schedule a repeat slot below.</p>
                <form (ngSubmit)="submitSupportTicket()" class="support-form">
                  <label for="supType">Request Type</label>
                  <select id="supType" name="supType" [(ngModel)]="supportType" class="sc-select">
                    <option value="BACKUP_CLASS">Repeat Backup Class</option>
                    <option value="MENTOR_DOUBT">1-on-1 Project / Code Doubt</option>
                    <option value="PLACEMENT_PREP">Mock Interview Slot</option>
                  </select>

                  <label for="supSubj">Topic / Module *</label>
                  <input id="supSubj" name="supSubj" [(ngModel)]="supportSubject" class="sc-input" placeholder="e.g., Power BI DAX Time Intelligence" required />

                  <label for="supSlot">Preferred Mode &amp; Timing</label>
                  <select id="supSlot" name="supSlot" [(ngModel)]="supportSlot" class="sc-select">
                    <option value="Weekday Evening 7:00 PM (Live Zoom)">Weekday Evening 7:00 PM (Live Zoom)</option>
                    <option value="Saturday 11:00 AM (Noida Sector 2 Lab)">Saturday 11:00 AM (Noida Sector 2 Lab)</option>
                    <option value="Morning 10:00 AM Hybrid Batch">Morning 10:00 AM Hybrid Batch</option>
                  </select>

                  <button type="submit" class="sc-btn sc-btn--primary">Submit Request →</button>
                </form>
              </div>

              <div class="panel">
                <h2>My Scheduled Backup &amp; Doubt Requests</h2>
                <div class="ticket-list">
                  @for (tk of supportTickets(); track tk.id) {
                    <div class="ticket-card">
                      <div class="card-top">
                        <span class="tag">{{ tk.type }}</span>
                        <span class="status-pill status-pill--green">{{ tk.status }}</span>
                      </div>
                      <strong>{{ tk.subject }}</strong>
                      <small>{{ tk.preferredSlot }} · {{ tk.createdAt }}</small>
                    </div>
                  }
                </div>
              </div>
            </div>
          }

          <!-- 9. MY PROFILE -->
          @if (tab() === 'PROFILE') {
            <div class="panel">
              <div class="panel-head">
                <h2>Student Profile Details</h2>
                <a routerLink="/student/onboarding" class="sc-btn sc-btn--primary">Update Details</a>
              </div>
              <div class="profile-grid">
                <div><span>Full Name</span><strong>{{ d.profile.fullName }}</strong></div>
                <div><span>Mobile</span><strong>{{ d.profile.phone || '—' }}</strong></div>
                <div><span>Email</span><strong>{{ d.profile.email }}</strong></div>
                <div><span>City</span><strong>{{ d.profile.city }}</strong></div>
                <div><span>College</span><strong>{{ d.profile.collegeName || '—' }}</strong></div>
                <div><span>Degree / Passout</span><strong>{{ d.profile.degree || '—' }} ({{ d.profile.graduationYear || '—' }})</strong></div>
                <div><span>Current Status</span><strong>{{ d.profile.currentStatus }}</strong></div>
                <div><span>Experience</span><strong>{{ d.profile.experienceYears ?? 0 }} years</strong></div>
                <div><span>Interested Course</span><strong>{{ d.profile.interestedCourseTitle || '—' }}</strong></div>
                <div><span>Career Track</span><strong>{{ d.profile.careerTrack || '—' }}</strong></div>
                <div><span>Resume</span><strong>{{ d.profile.resumeFileName || d.profile.resumeUrl || 'Not uploaded' }}</strong></div>
              </div>
            </div>
          }
          }
        }
      </section>
    </div>

    <!-- INTERACTIVE COURSE PURCHASE CHECKOUT MODAL -->
    @if (checkoutCourse(); as buyCourse) {
      <div class="checkout-backdrop" (click)="checkoutCourse.set(null)">
        <div class="checkout-modal sc-card" (click)="$event.stopPropagation()">
          <div class="checkout-head">
            <div>
              <span class="tag">VERIFIED STUDENT ENROLLMENT</span>
              <h2>Purchase {{ buyCourse.title }}</h2>
              <p class="meta">{{ buyCourse.duration }} · {{ buyCourse.categoryName }}</p>
            </div>
            <button type="button" class="close-btn" (click)="checkoutCourse.set(null)" aria-label="Close checkout">✕</button>
          </div>

          <div class="checkout-section">
            <span class="chk-label">1. Select Batch Mode</span>
            <div class="chk-grid">
              <button type="button" [class.active]="checkoutMode() === 'OFFLINE'" (click)="checkoutMode.set('OFFLINE')">
                🏛️ Noida Sec-2 Lab
              </button>
              <button type="button" [class.active]="checkoutMode() === 'ONLINE'" (click)="checkoutMode.set('ONLINE')">
                💻 Live Interactive Online
              </button>
            </div>
          </div>

          <div class="checkout-section">
            <span class="chk-label">2. Payment Plan</span>
            <div class="chk-grid">
              <button type="button" [class.active]="checkoutPlan() === 'FULL'" (click)="checkoutPlan.set('FULL')">
                <strong>Full Tuition (10% Off)</strong>
                <small>₹ {{ fullDiscountedFee() | number:'1.0-0' }}</small>
              </button>
              <button type="button" [class.active]="checkoutPlan() === 'EMI'" (click)="checkoutPlan.set('EMI')">
                <strong>0% Interest EMI</strong>
                <small>₹ {{ courseEmi(buyCourse.slug, buyCourse.publishedFee) | number:'1.0-0' }}/mo</small>
              </button>
            </div>
          </div>

          <div class="checkout-summary">
            <div>
              <span>Total Payable Today</span>
              <strong>₹ {{ checkoutPayableNow() | number:'1.0-0' }}</strong>
            </div>
            <small>Includes 1-Yr LMS Recordings, 15+ Capstones &amp; 100% Job Assistance</small>
          </div>

          <button
            type="button"
            class="sc-btn sc-btn--accent confirm-buy-btn"
            [disabled]="busyId() === buyCourse.id"
            (click)="confirmCoursePurchase()"
          >
            {{ busyId() === buyCourse.id ? 'Activating Cohort...' : 'Confirm & Unlock Course →' }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .student-portal {
      display: grid;
      grid-template-columns: 275px 1fr;
      min-height: 100vh;
      background: #f1f5f9;
      transition: grid-template-columns 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .student-portal.portal-collapsed {
      grid-template-columns: 78px 1fr;
    }
    .portal-sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      width: 275px;
      overflow-y: auto;
      overflow-x: hidden;
      background: linear-gradient(180deg, #071738 0%, #0a2463 100%);
      color: #e2e8f0;
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      z-index: 400;
      transition: width 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease;
    }
    .portal-sidebar.is-collapsed {
      width: 78px;
      padding: 20px 10px;
    }
    .portal-sidebar.is-collapsed:hover {
      width: 275px;
      padding: 20px 14px;
      box-shadow: 18px 0 46px rgba(7, 23, 56, 0.45);
    }
    .portal-sidebar.is-collapsed:not(:hover) .user-meta,
    .portal-sidebar.is-collapsed:not(:hover) .nav-label,
    .portal-sidebar.is-collapsed:not(:hover) .nav-count {
      opacity: 0;
      width: 0;
      overflow: hidden;
      white-space: nowrap;
      pointer-events: none;
    }
    .portal-sidebar.is-collapsed:not(:hover) .sidebar-nav button,
    .portal-sidebar.is-collapsed:not(:hover) .sidebar-footer a,
    .portal-sidebar.is-collapsed:not(:hover) .sidebar-footer button {
      justify-content: center;
      padding: 10px;
    }
    .sidebar-brand {
      display: flex; align-items: center; gap: 10px; text-decoration: none;
      padding: 2px 2px 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .sb-logo-wrap {
      width: 36px; height: 36px; border-radius: 10px; background: #fff;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .sb-logo-wrap img { width: 25px; height: 25px; object-fit: contain; }
    .sb-brand-title { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; color: #fff; font-size: 0.96rem; }
    .portal-sidebar.is-collapsed:not(:hover) .sidebar-brand { justify-content: center; }
    .sidebar-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    }
    .sidebar-user { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
    .avatar {
      width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
      background: linear-gradient(135deg, #f59e0b, #d97706); color: #071738;
      display: grid; place-items: center; font-weight: 800;
    }
    .user-meta { min-width: 0; transition: opacity 0.18s ease; }
    .sidebar-user strong { display: block; color: #fff; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sidebar-user span { display: block; font-size: 0.74rem; color: #93c5fd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .collapse-btn {
      border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.08);
      color: #fff; width: 28px; height: 28px; border-radius: 8px; cursor: pointer; flex-shrink: 0;
      font-size: 0.72rem; display: grid; place-items: center;
    }
    .portal-sidebar.is-collapsed:not(:hover) .collapse-btn { display: none; }

    .sidebar-nav { display: grid; gap: 4px; }
    .sidebar-nav button {
      display: flex; align-items: center; gap: 10px; text-align: left;
      background: transparent; border: none; color: #cbd5e1;
      padding: 10px 12px; border-radius: 10px; font-family: inherit; font-size: 0.86rem; font-weight: 600; cursor: pointer;
      white-space: nowrap;
    }
    .nav-ico { font-size: 1rem; width: 22px; text-align: center; flex-shrink: 0; }
    .nav-label { flex: 1; white-space: nowrap; transition: opacity 0.18s ease; }
    .sidebar-nav button.active,
    .sidebar-nav button:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
    .sidebar-nav button.active { border-left: 3px solid #f59e0b; }
    .nav-count {
      font-size: 0.68rem; font-weight: 800; background: rgba(255, 255, 255, 0.14); color: #fbbf24;
      padding: 2px 7px; border-radius: 999px; flex-shrink: 0;
    }
    .sidebar-footer { margin-top: auto; display: grid; gap: 7px; }
    .site-link-btn, .edit-profile-btn, .logout-btn {
      display: flex; align-items: center; gap: 8px;
      padding: 9px 12px; border-radius: 10px; font-size: 0.82rem; font-weight: 700;
      cursor: pointer; text-decoration: none; font-family: inherit; white-space: nowrap;
    }
    .site-link-btn { background: rgba(255, 255, 255, 0.06); color: #cbd5e1; }
    .edit-profile-btn { background: rgba(255, 255, 255, 0.12); color: #fff; }
    .logout-btn { background: transparent; border: 1px solid rgba(255, 255, 255, 0.24); color: #fca5a5; }

    .portal-main { padding: 20px 28px 60px; display: grid; gap: 18px; align-content: start; min-width: 0; }
    .top-utility-bar {
      background: #fff; border: 1px solid var(--sc-border); border-radius: 14px;
      padding: 10px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
    }
    .util-left { display: flex; align-items: center; gap: 12px; }
    .util-toggle-btn {
      border: 1px solid var(--sc-border); background: #f8fafc; color: var(--sc-navy);
      font-family: inherit; font-size: 0.78rem; font-weight: 700; padding: 6px 11px; border-radius: 8px; cursor: pointer;
    }
    .util-crumb { font-size: 0.82rem; color: var(--sc-slate-500); }
    .util-crumb strong { color: var(--sc-navy); }
    .util-actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .util-chip {
      border: 1px solid var(--sc-border); background: #fff; color: var(--sc-navy);
      font-family: inherit; font-size: 0.78rem; font-weight: 700; padding: 6px 12px; border-radius: 999px; cursor: pointer;
    }
    .util-chip--amber { background: #fffbeb; border-color: #fde68a; color: #b45309; }

    .demo-bar {
      background: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 12px 16px;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
    }
    .demo-bar strong { display: block; font-size: 0.85rem; color: #92400e; }
    .demo-bar span { font-size: 0.79rem; color: #78350f; }
    .demo-switch-btn {
      border: none; background: #0a2463; color: #fff; font-family: inherit;
      font-size: 0.8rem; font-weight: 700; padding: 8px 14px; border-radius: 9px; cursor: pointer;
    }

    .welcome-banner {
      background: linear-gradient(135deg, #071738 0%, #1d4ed8 100%);
      color: #fff; border-radius: 20px; padding: 24px 28px;
      display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap;
    }
    .welcome-banner .pill {
      display: inline-block; font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.08em; background: rgba(251, 191, 36, 0.18); color: #fbbf24;
      padding: 4px 10px; border-radius: 999px; margin-bottom: 8px;
    }
    .welcome-banner h1 { font-size: 1.55rem; margin-bottom: 4px; }
    .welcome-banner p { margin: 0; color: #cbd5e1; font-size: 0.92rem; }
    .completion-box {
      min-width: 220px; background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14); padding: 14px 16px; border-radius: 14px;
    }
    .completion-head { display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 8px; }

    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .kpi-card { background: #fff; border: 1px solid var(--sc-border); border-radius: 16px; padding: 16px 18px; }
    .kpi-card span { display: block; font-size: 0.8rem; color: var(--sc-slate-500); font-weight: 600; }
    .kpi-card strong { font-size: 1.48rem; color: var(--sc-navy); font-family: 'Plus Jakarta Sans', sans-serif; }

    .panel { background: #fff; border: 1px solid var(--sc-border); border-radius: 18px; padding: 22px; }
    .next-class-panel {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
      background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%); border-left: 4px solid #1d4ed8;
    }
    .next-class-panel h2 { margin: 8px 0 4px; }
    .next-class-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .panel-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; }
    .panel h2 { font-size: 1.18rem; color: var(--sc-navy); margin: 0; }
    .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; }
    .learning-card, .job-card {
      border: 1px solid var(--sc-border); border-radius: 16px; padding: 18px;
      display: grid; gap: 10px; align-content: start; background: #fbfdff;
    }
    .card-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .tag {
      font-size: 0.72rem; font-weight: 700; color: var(--sc-primary); background: var(--sc-primary-soft);
      padding: 3px 9px; border-radius: 999px;
    }
    .status-pill {
      font-size: 0.72rem; font-weight: 700; padding: 3px 9px; border-radius: 999px;
      background: #e2e8f0; color: var(--sc-navy);
    }
    .status-pill--green { background: var(--sc-emerald-soft); color: var(--sc-emerald); }
    .meta { margin: 0; font-size: 0.83rem; color: var(--sc-slate-600); }
    .desc, .elig { margin: 0; font-size: 0.85rem; color: var(--sc-slate-700); }
    .batch-box {
      background: #fff; border: 1px solid var(--sc-border); border-radius: 10px; padding: 10px 12px;
      display: grid; gap: 2px; font-size: 0.82rem;
    }
    .meters { display: grid; gap: 10px; margin-top: 4px; }
    .meter-label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; }
    .progress-track { height: 8px; background: rgba(148, 163, 184, 0.25); border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: #2563eb; border-radius: 999px; }
    .progress-fill--green { background: #10b981; }
    .progress-fill--amber { background: #f59e0b; }
    .course-actions, .job-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; }
    .link-action { background: none; border: none; color: var(--sc-primary); font-weight: 700; font-size: 0.86rem; cursor: pointer; }
    .table-wrap { overflow-x: auto; margin-top: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--sc-border); }
    th { color: var(--sc-slate-500); font-size: 0.76rem; text-transform: uppercase; }

    .checkout-intro {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;
      border-top: 4px solid #f59e0b;
    }
    .checkout-intro h2 { margin: 8px 0 4px; }
    .unlocked-pill {
      font-size: 0.78rem; font-weight: 800; color: #059669; background: #ecfdf5;
      padding: 7px 12px; border-radius: 999px; border: 1px solid #a7f3d0;
    }
    .price-box {
      display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
      background: #fff; border: 1px solid var(--sc-border); border-radius: 11px; padding: 10px 12px;
    }
    .price-box small { display: block; font-size: 0.68rem; color: var(--sc-slate-500); font-weight: 700; }
    .price-box strong { font-size: 1.05rem; color: var(--sc-navy); }
    .price-box span { font-size: 0.88rem; font-weight: 700; color: #059669; }

    .score-pill {
      align-self: flex-start; font-size: 0.76rem; font-weight: 800;
      background: #ecfdf5; color: #059669; padding: 4px 10px; border-radius: 999px;
    }
    .quiz-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; }
    .quiz-head h2 { margin: 6px 0 0; }
    .quiz-questions { display: grid; gap: 16px; }
    .q-block {
      border: 1px solid var(--sc-border); border-radius: 14px; padding: 16px; background: #f8fafc;
    }
    .q-block strong { display: block; margin-bottom: 10px; color: var(--sc-navy); }
    .q-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .q-opt {
      display: flex; align-items: center; gap: 8px; text-align: left;
      border: 1px solid #cbd5e1; background: #fff; border-radius: 10px; padding: 10px 12px;
      font-family: inherit; font-size: 0.86rem; cursor: pointer;
    }
    .q-opt.selected { border-color: var(--sc-primary); background: #eff6ff; font-weight: 700; }
    .opt-key {
      width: 22px; height: 22px; border-radius: 999px; background: #e2e8f0; color: var(--sc-navy);
      font-size: 0.72rem; font-weight: 800; display: grid; place-items: center; flex-shrink: 0;
    }
    .q-opt.selected .opt-key { background: var(--sc-primary); color: #fff; }
    .quiz-foot {
      margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--sc-border);
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
    }
    .result-banner {
      background: linear-gradient(135deg, #071738 0%, #1d4ed8 100%); color: #fff;
      border-radius: 16px; padding: 20px; display: flex; flex-wrap: wrap; justify-content: space-between;
      align-items: center; gap: 14px; margin-bottom: 18px;
    }
    .result-banner h3 { color: #fbbf24; margin: 6px 0 4px; }
    .result-banner p { margin: 0; font-size: 0.88rem; color: #dbeafe; }
    .review-list { display: grid; gap: 10px; }
    .review-item {
      border: 1px solid #fecaca; background: #fef2f2; border-radius: 12px; padding: 14px;
    }
    .review-item.correct { border-color: #a7f3d0; background: #ecfdf5; }
    .ans-line { margin: 6px 0 4px; font-size: 0.85rem; }

    .coaching-hero-panel {
      background: linear-gradient(135deg, #071738 0%, #0a2463 100%); color: #fff;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
    }
    .coaching-hero-panel .pill {
      display: inline-block; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em;
      color: #fbbf24; background: rgba(251, 191, 36, 0.16); padding: 4px 10px; border-radius: 999px; margin-bottom: 8px;
    }
    .coaching-hero-panel h2 { color: #fff; margin-bottom: 6px; }
    .coaching-hero-panel p { margin: 0; color: #cbd5e1; max-width: 660px; font-size: 0.9rem; }
    .coaching-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .coaching-card { display: flex; flex-direction: column; gap: 10px; border-top: 3.5px solid #1d4ed8; }
    .coaching-card h3 { font-size: 1.02rem; }
    .coach-ico {
      width: 38px; height: 38px; border-radius: 10px; background: #eff6ff; font-size: 1.15rem;
      display: grid; place-items: center;
    }
    .coach-foot { margin-top: auto; font-size: 0.78rem; font-weight: 700; color: #059669; padding-top: 8px; border-top: 1px solid var(--sc-border); }
    .rhythm-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 14px; }
    .rhythm-step {
      background: #f8fafc; border: 1px solid var(--sc-border); border-radius: 12px; padding: 14px;
      display: flex; flex-direction: column; gap: 4px;
    }
    .r-day { font-size: 0.68rem; font-weight: 800; color: var(--sc-primary); letter-spacing: 0.06em; }
    .rhythm-step small { font-size: 0.78rem; color: var(--sc-slate-600); }

    .filter-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .f-chip {
      border: 1px solid var(--sc-border); background: #f8fafc; color: var(--sc-slate-700);
      font-family: inherit; font-size: 0.76rem; font-weight: 700; padding: 6px 11px; border-radius: 999px; cursor: pointer;
    }
    .f-chip.active, .f-chip:hover { background: var(--sc-primary); color: #fff; border-color: var(--sc-primary); }

    .rec-list { display: grid; gap: 12px; }
    .rec-card {
      border: 1px solid var(--sc-border); border-radius: 14px; padding: 16px;
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px;
    }
    .rec-card.rec-watched { background: #f0fdf4; border-color: #bbf7d0; }
    .rec-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
    .rec-main h3 { font-size: 1rem; margin: 2px 0 4px; }
    .rec-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .watch-toggle {
      border: 1px solid #cbd5e1; background: #fff; color: var(--sc-navy); font-family: inherit;
      font-size: 0.78rem; font-weight: 700; padding: 8px 12px; border-radius: 9px; cursor: pointer;
    }
    .watch-toggle.done { background: #059669; border-color: #059669; color: #fff; }
    .mini-btn { padding: 8px 12px; font-size: 0.78rem; min-height: 36px; }

    .cert-ready-card {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
      border-top: 4px solid #f59e0b;
    }
    .cert-ready-card h2 { margin: 8px 0 4px; }
    .submitted-link {
      font-size: 0.76rem; font-weight: 600; color: #059669; word-break: break-all;
      background: #ecfdf5; padding: 7px 10px; border-radius: 8px;
    }
    .proj-submit-row { display: flex; gap: 6px; }
    .proj-submit-row input {
      flex: 1; min-width: 0; border: 1px solid #cbd5e1; border-radius: 9px; padding: 7px 10px; font-size: 0.8rem;
    }

    .support-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .support-form { display: grid; gap: 10px; }
    .support-form label { font-size: 0.8rem; font-weight: 700; color: var(--sc-slate-700); }
    .ticket-list { display: grid; gap: 10px; margin-top: 12px; }
    .ticket-card {
      border: 1px solid var(--sc-border); border-radius: 12px; padding: 13px;
      display: grid; gap: 4px; background: #f8fafc;
    }
    .ticket-card small { font-size: 0.76rem; color: var(--sc-slate-500); }
    .profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
    .profile-grid div { background: #f8fafc; border: 1px solid var(--sc-border); border-radius: 12px; padding: 12px 14px; }
    .profile-grid span { display: block; font-size: 0.76rem; color: var(--sc-slate-500); margin-bottom: 4px; }
    .toast-ok {
      background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;
      border-radius: 12px; padding: 11px 16px; font-weight: 600;
    }
    .empty-state, .loading-card {
      background: #fff; padding: 36px; border-radius: 16px; text-align: center;
      border: 1px solid var(--sc-border); color: var(--sc-slate-600);
    }

    .checkout-backdrop {
      position: fixed; inset: 0; z-index: 1050; background: rgba(7, 23, 56, 0.62);
      backdrop-filter: blur(4px); display: grid; place-items: center; padding: 18px;
    }
    .checkout-modal {
      width: min(500px, 100%); padding: 24px; border-radius: 20px; display: grid; gap: 16px;
    }
    .checkout-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .checkout-head h2 { margin: 6px 0 2px; font-size: 1.24rem; }
    .close-btn {
      border: 1px solid var(--sc-border); background: #f1f5f9; width: 32px; height: 32px;
      border-radius: 999px; cursor: pointer; font-weight: 700;
    }
    .chk-label { display: block; font-size: 0.76rem; font-weight: 800; color: var(--sc-slate-600); margin-bottom: 6px; }
    .chk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .chk-grid button {
      border: 1px solid var(--sc-border); background: #f8fafc; border-radius: 11px; padding: 10px 12px;
      text-align: left; font-family: inherit; cursor: pointer; display: grid; gap: 2px;
    }
    .chk-grid button.active { border-color: var(--sc-primary); background: #eff6ff; color: var(--sc-primary); font-weight: 700; }
    .checkout-summary {
      background: #071738; color: #fff; border-radius: 13px; padding: 14px 16px;
    }
    .checkout-summary > div { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .checkout-summary strong { font-size: 1.32rem; color: #fbbf24; }
    .checkout-summary small { font-size: 0.74rem; color: #cbd5e1; }
    .confirm-buy-btn { width: 100%; }

    @media (max-width: 1080px) {
      .coaching-grid, .rhythm-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 980px) {
      .student-portal, .student-portal.portal-collapsed { grid-template-columns: 1fr; }
      .portal-sidebar, .portal-sidebar.is-collapsed { position: static; height: auto; width: 100%; }
      .portal-sidebar.is-collapsed:not(:hover) .user-meta,
      .portal-sidebar.is-collapsed:not(:hover) .nav-label,
      .portal-sidebar.is-collapsed:not(:hover) .nav-count { opacity: 1; width: auto; }
      .kpi-grid, .support-grid, .q-options, .coaching-grid, .rhythm-grid { grid-template-columns: 1fr; }
      .portal-main { padding: 18px 16px 48px; }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly portalApi = inject(PortalApiService);
  private readonly route = inject(ActivatedRoute);

  readonly data = signal<StudentDashboardData | null>(null);
  readonly loading = signal(true);
  readonly tab = signal<PortalTab>('LEARNING');
  readonly sidebarCollapsed = signal(false);
  readonly busyId = signal<number | null>(null);
  readonly bannerMessage = signal<string | null>(null);

  readonly recordingModules = ['All', 'Excel', 'SQL', 'Power BI', 'Python & AI', 'Placement Prep'];
  readonly selectedRecordingModule = signal('All');
  readonly recordings = signal<StudentRecordingItem[]>(DEMO_RECORDINGS.map((r) => ({ ...r })));

  readonly capstones = signal<StudentCapstoneItem[]>(DEMO_CAPSTONES.map((c) => ({ ...c })));
  readonly projectLinks = signal<Record<number, string>>({});

  readonly papers = signal<AptitudePaper[]>(DEMO_APTITUDE_PAPERS);
  readonly activePaper = signal<AptitudePaper | null>(null);
  readonly selectedAnswers = signal<Record<number, number>>({});
  readonly paperSubmitted = signal(false);
  readonly paperScores = signal<Record<number, number>>({});

  readonly coachingPractices = COACHING_PRACTICES;
  readonly checkoutCourse = signal<StudentDashboardData['recommendedCourses'][number] | null>(null);
  readonly checkoutMode = signal<'OFFLINE' | 'ONLINE'>('OFFLINE');
  readonly checkoutPlan = signal<'FULL' | 'EMI'>('EMI');

  readonly jobFilter = signal<'ALL' | 'APPLIED' | 'OPEN'>('ALL');
  readonly supportTickets = signal<StudentSupportTicket[]>(DEMO_SUPPORT_TICKETS.map((t) => ({ ...t })));
  supportType: StudentSupportTicket['type'] = 'BACKUP_CLASS';
  supportSubject = '';
  supportSlot = 'Saturday 11:00 AM (Noida Sector 2 Lab)';

  readonly watchedCount = computed(() => this.recordings().filter((r) => r.watched).length);
  readonly completedCapstonesCount = computed(() => this.capstones().filter((c) => c.status === 'COMPLETED').length);
  readonly bestAptitudeScore = computed(() => {
    const vals = Object.values(this.paperScores());
    return vals.length ? Math.max(...vals) : null;
  });
  readonly answeredCount = computed(() => Object.keys(this.selectedAnswers()).length);
  readonly lastCorrectCount = computed(() => {
    const p = this.activePaper();
    if (!p) return 0;
    return p.questions.filter((q) => this.selectedAnswers()[q.id] === q.correctIndex).length;
  });
  readonly lastResultScore = computed(() => {
    const p = this.activePaper();
    if (!p || !p.questions.length) return 0;
    return Math.round((this.lastCorrectCount() / p.questions.length) * 100);
  });

  readonly filteredRecordings = computed(() => {
    const mod = this.selectedRecordingModule();
    return mod === 'All' ? this.recordings() : this.recordings().filter((r) => r.module === mod);
  });

  readonly filteredJobs = computed(() => {
    const drives = this.data()?.placementDrives ?? [];
    const filter = this.jobFilter();
    if (filter === 'APPLIED') return drives.filter((d) => d.applied);
    if (filter === 'OPEN') return drives.filter((d) => !d.applied);
    return drives;
  });

  activeTabLabel(): string {
    const map: Record<PortalTab, string> = {
      LEARNING: 'My Learning',
      COURSES: 'Buy & Enroll Courses',
      APTITUDE: 'Aptitude Papers',
      COACHING: 'Our Coaching Method',
      LIBRARY: 'Recordings & Notes',
      PROJECTS: 'Capstones & Certificate',
      JOBS: 'Placement Drives',
      SUPPORT: 'Backup & Mentor Desk',
      PROFILE: 'My Profile'
    };
    return map[this.tab()];
  }

  ngOnInit(): void {
    this.loadDashboard();
    this.route.queryParamMap.subscribe((params) => {
      const requestedTab = params.get('tab') as PortalTab | null;
      const buySlug = params.get('buy');
      if (requestedTab) {
        this.tab.set(requestedTab);
      }
      if (buySlug) {
        this.tab.set('COURSES');
        const found = this.data()?.recommendedCourses.find((c) => c.slug === buySlug);
        if (found) this.openPurchaseDrawer(found);
      }
    });
  }

  initials(): string {
    const name = this.data()?.profile?.fullName || this.auth.user()?.fullName || 'SC';
    return name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? '').join('');
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.portalApi.getStudentDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
        const buySlug = this.route.snapshot.queryParamMap.get('buy');
        if (buySlug) {
          const found = res.recommendedCourses.find((c) => c.slug === buySlug);
          if (found) this.openPurchaseDrawer(found);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  isEnrolled(courseId: number): boolean {
    return (this.data()?.enrollments ?? []).some((e) => e.courseId === courseId);
  }

  courseFee(slug: string, publishedFee: number): number {
    if (publishedFee > 0) return publishedFee;
    return COURSE_TUITION_MAP[slug]?.fullFee ?? 21999;
  }

  courseEmi(slug: string, publishedFee: number): number {
    const fee = this.courseFee(slug, publishedFee);
    const months = COURSE_TUITION_MAP[slug]?.emiMonths ?? 4;
    return Math.round(fee / months);
  }

  fullDiscountedFee(): number {
    const c = this.checkoutCourse();
    if (!c) return 0;
    return Math.round(this.courseFee(c.slug, c.publishedFee) * 0.9);
  }

  checkoutPayableNow(): number {
    const c = this.checkoutCourse();
    if (!c) return 0;
    return this.checkoutPlan() === 'FULL' ? this.fullDiscountedFee() : this.courseEmi(c.slug, c.publishedFee);
  }

  openPurchaseDrawer(course: StudentDashboardData['recommendedCourses'][number]): void {
    this.checkoutCourse.set(course);
  }

  confirmCoursePurchase(): void {
    const course = this.checkoutCourse();
    if (!course) return;
    this.enroll(course.id);
    this.checkoutCourse.set(null);
  }

  startPaper(paper: AptitudePaper): void {
    this.activePaper.set(paper);
    this.selectedAnswers.set({});
    this.paperSubmitted.set(false);
  }

  selectAnswer(qId: number, optIdx: number): void {
    this.selectedAnswers.update((m) => ({ ...m, [qId]: optIdx }));
  }

  optionLetter(idx: number): string {
    return ['A', 'B', 'C', 'D'][idx] ?? 'A';
  }

  submitPaper(): void {
    const paper = this.activePaper();
    if (!paper) return;
    this.paperSubmitted.set(true);
    const score = this.lastResultScore();
    this.paperScores.update((m) => ({ ...m, [paper.id]: Math.max(m[paper.id] ?? 0, score) }));
  }

  toggleRecordingWatched(id: number): void {
    this.recordings.update((list) => list.map((r) => (r.id === id ? { ...r, watched: !r.watched } : r)));
  }

  setProjectLink(id: number, value: string): void {
    this.projectLinks.update((m) => ({ ...m, [id]: value }));
  }

  submitCapstone(id: number): void {
    const url = (this.projectLinks()[id] || '').trim();
    if (!url) {
      this.bannerMessage.set('Please paste a GitHub, Power BI, or Google Drive link before submitting.');
      return;
    }
    this.capstones.update((list) =>
      list.map((c) =>
        c.id === id
          ? { ...c, status: 'COMPLETED', submissionUrl: url, mentorFeedback: 'Link submitted for mentor scorecard review!' }
          : c
      )
    );
    this.bannerMessage.set('Capstone project link submitted for review!');
  }

  submitSupportTicket(): void {
    const subject = this.supportSubject.trim();
    if (!subject) return;
    this.supportTickets.update((list) => [
      {
        id: Date.now(),
        type: this.supportType,
        subject,
        preferredSlot: this.supportSlot,
        status: 'IN_REVIEW',
        createdAt: 'Just now'
      },
      ...list
    ]);
    this.supportSubject = '';
    this.bannerMessage.set('Backup / mentor request logged! Our Noida coordinator will confirm shortly.');
  }

  enroll(courseId: number): void {
    this.busyId.set(courseId);
    this.portalApi.enrollInCourse(courseId).subscribe({
      next: (created) => {
        this.busyId.set(null);
        this.bannerMessage.set('Course unlocked & enrolled: ' + created.courseTitle + '!');
        if (this.auth.isDemoStudent()) {
          this.data.update((curr) =>
            curr
              ? {
                  ...curr,
                  stats: { ...curr.stats, enrolledCoursesCount: curr.stats.enrolledCoursesCount + 1 },
                  enrollments: [created, ...curr.enrollments]
                }
              : curr
          );
          this.tab.set('LEARNING');
        } else {
          this.tab.set('LEARNING');
          this.loadDashboard();
        }
      },
      error: () => this.busyId.set(null)
    });
  }

  applyJob(jobId: number): void {
    this.busyId.set(jobId);
    this.portalApi.applyToJob(jobId).subscribe({
      next: (updated) => {
        this.busyId.set(null);
        this.bannerMessage.set('Placement application submitted!');
        if (this.auth.isDemoStudent()) {
          this.data.update((curr) =>
            curr
              ? {
                  ...curr,
                  stats: { ...curr.stats, jobApplicationsCount: curr.stats.jobApplicationsCount + 1 },
                  placementDrives: curr.placementDrives.map((j) => (j.jobId === jobId ? updated : j))
                }
              : curr
          );
        } else {
          this.loadDashboard();
        }
      },
      error: () => this.busyId.set(null)
    });
  }
}
