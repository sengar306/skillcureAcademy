import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MentorNoteItem, PortalApiService } from '../../../core/services/portal-api.service';
import { PublicApiService } from '../../../core/services/public-api.service';
import { FALLBACK_COURSES } from '../../../core/data/fallback-public-data';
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
import { CourseSummary } from '../../../shared/models/public.models';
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

interface StudyGoalItem {
  id: number;
  text: string;
  done: boolean;
}

interface RoadmapVideo {
  id: 'ai-roadmap' | 'interview-prep';
  badge: string;
  title: string;
  subtitle: string;
  videoUrl: string;
  posterUrl: string;
  ctaLabel: string;
  ctaTab: PortalTab;
  chapters: Array<{ time: number; label: string }>;
}

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- CLEAN MINIMAL STUDENT TOP HEADER -->
    <header class="stu-header">
      <div class="hd-left">
        <button
          type="button"
          class="rail-btn"
          (click)="sidebarCollapsed.set(!sidebarCollapsed())"
          [title]="sidebarCollapsed() ? 'Pin Sidebar Open' : 'Collapse Sidebar (Hover to Show)'"
          aria-label="Toggle sidebar"
        >
          {{ sidebarCollapsed() ? '☰' : '◀' }}
        </button>
        <a routerLink="/" class="hd-brand">
          <img src="/assets/brand/skillcure-logo.png" alt="SkillCure Academy" width="32" height="32" />
          <span>SkillCure <strong>Academy</strong></span>
        </a>
      </div>

      <div class="hd-right">
        @if (auth.isDemoStudent()) {
          <button type="button" class="hd-otp" (click)="auth.logout('/login')">Verify with OTP</button>
        }
        <button type="button" class="hd-user" (click)="tab.set('PROFILE')" title="Student Profile">
          <span class="hd-avatar">{{ initials() }}</span>
          <span class="hd-name">{{ data()?.profile?.fullName || 'Learner' }}</span>
        </button>
        <button type="button" class="hd-logout" (click)="auth.logout('/login')">Sign Out</button>
      </div>
    </header>

    <!-- 3-COLUMN CLEAN STUDENT PORTAL SHELL -->
    <div class="stu-shell" [class.is-collapsed]="sidebarCollapsed()">
      <!-- 1. CLEAN WHITE LEFT NAVIGATION SIDEBAR -->
      <aside class="stu-sidebar" [class.collapsed]="sidebarCollapsed()">
        <nav class="sb-menu" aria-label="Student portal navigation">
          <button type="button" [class.active]="tab() === 'LEARNING'" (click)="tab.set('LEARNING')" title="Home">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-5h4v5h5V9.5"/></svg>
            <span class="lbl">Home</span>
          </button>

          <div class="sb-section-lbl">Learn</div>
          <button type="button" [class.active]="tab() === 'LIBRARY'" (click)="tab.set('LIBRARY')" title="Modules & Resources">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5Z"/></svg>
            <span class="lbl">Modules &amp; Resources</span>
          </button>
          <button type="button" [class.active]="tab() === 'COURSES'" (click)="tab.set('COURSES')" title="Courses">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-5"/></svg>
            <span class="lbl">Courses</span>
          </button>
          <button type="button" [class.active]="tab() === 'APTITUDE'" (click)="tab.set('APTITUDE')" title="Aptitude Papers">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/></svg>
            <span class="lbl">Aptitude Papers</span>
          </button>
          <button type="button" [class.active]="tab() === 'PROJECTS'" (click)="tab.set('PROJECTS')" title="Capstones & Cert">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            <span class="lbl">Capstones &amp; Cert</span>
          </button>

          <div class="sb-section-lbl">Career &amp; Lab</div>
          <button type="button" [class.active]="tab() === 'COACHING'" (click)="tab.set('COACHING')" title="What We Do">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span class="lbl">What We Do</span>
          </button>
          <button type="button" [class.active]="tab() === 'JOBS'" (click)="tab.set('JOBS')" title="Hiring Drives">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
            <span class="lbl">Hiring Drives</span>
          </button>
          <button type="button" [class.active]="tab() === 'SUPPORT' || tab() === 'PROFILE'" (click)="tab.set('SUPPORT')" title="Counsellor & Profile">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            <span class="lbl">Counsellor &amp; Profile</span>
          </button>
        </nav>

        <div class="sb-bottom">
          <a routerLink="/" class="sb-ext" title="Back to Main Website">
            <svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>
            <span class="lbl">Public Website</span>
          </a>
        </div>
      </aside>

      <!-- 2. CENTER SPACIOUS LEARNING WORKSPACE -->
      <main class="stu-main">
        @if (bannerMessage()) {
          <div class="toast-clean" role="status">
            <span>{{ bannerMessage() }}</span>
            <button type="button" (click)="bannerMessage.set(null)" aria-label="Dismiss">✕</button>
          </div>
        }

        @if (loading()) {
          <div class="clean-card loading-box">Loading your learning hub...</div>
        } @else {
          @if (data(); as d) {
          <!-- HOME TAB (SIMPLE, AIRY, ACCIOJOB-STYLE ROADMAP + INTERESTS) -->
          @if (tab() === 'LEARNING') {
            <section class="clean-card greet-card">
              <div class="greet-top">
                <div>
                  <h1>Hi {{ firstName() }} <span aria-hidden="true">👋</span></h1>
                  <button type="button" class="counselling-link" (click)="tab.set('SUPPORT')">
                    Book 1-on-1 Counselling 📞
                  </button>
                </div>
                <div class="greet-actions">
                  <button type="button" class="pill-btn pill-btn--soft" (click)="tab.set('COURSES')">
                    Explore {{ catalogCourses().length }} Courses →
                  </button>
                </div>
              </div>
              <p class="greet-intro">{{ trackIntro() }}</p>
            </section>

            <!-- ACCORDION #1: INTERACTIVE START ROADMAP WITH VISUAL MENTOR CARDS -->
            <section class="clean-card accordion-card">
              <button type="button" class="acc-head" (click)="roadmapOpen.set(!roadmapOpen())">
                <span>Start Roadmap</span>
                <span class="acc-chev" [class.flipped]="!roadmapOpen()">⌃</span>
              </button>

              @if (roadmapOpen()) {
                <div class="roadmap-cards">
                  <!-- Card 1: AI Roadmap Video -->
                  <div class="rm-col">
                    <span class="step-dot">1</span>
                    <article
                      class="visual-card visual-card--art"
                      style="background-image: url('/assets/videos/thumb-ai-roadmap.jpg')"
                      (click)="openVideo('ai-roadmap')"
                    >
                      <div class="vc-overlay"></div>
                      <div class="vc-copy">
                        <span class="vc-brand">AI VIDEO · 0:15</span>
                        <h3>Master Your {{ shortTrackName() }} Roadmap</h3>
                        <p>Discover how Noida &amp; Live Online labs turn fundamentals into portfolio projects.</p>
                      </div>
                      <span class="vc-play" aria-hidden="true">▶ Watch AI Video</span>
                    </article>
                  </div>

                  <!-- Card 2: Template Interview Video -->
                  <div class="rm-col">
                    <span class="step-dot">2</span>
                    <article
                      class="visual-card visual-card--art"
                      style="background-image: url('/assets/videos/thumb-interview-prep.jpg')"
                      (click)="openVideo('interview-prep')"
                    >
                      <div class="vc-overlay"></div>
                      <div class="vc-copy">
                        <span class="vc-brand">TEMPLATE VIDEO · 0:15</span>
                        <h3>How to Clear Tech &amp; Aptitude Interviews?</h3>
                        <p>Watch our timed paper &amp; mock panel walkthrough before partner hiring drives.</p>
                      </div>
                      <span class="vc-play" aria-hidden="true">▶ Watch Guide Video</span>
                    </article>
                  </div>
                </div>
              }
            </section>

            <!-- ACCORDION #2: ACTIVE COHORTS OR CLICKABLE COURSE INTERESTS -->
            <section class="clean-card accordion-card">
              <div class="acc-head-static">
                <span>
                  {{ d.enrollments.length > 0 ? 'My Enrolled Cohorts' : 'Courses &amp; Saved Interests' }}
                </span>
                <button type="button" class="link-inline" (click)="tab.set('COURSES')">
                  View All {{ catalogCourses().length }} Courses →
                </button>
              </div>

              @if (d.enrollments.length > 0) {
                <div class="clean-grid-2">
                  @for (enr of d.enrollments; track enr.id) {
                    <article class="sub-card">
                      <div class="sub-top">
                        <span class="soft-chip">{{ enr.categoryName }}</span>
                        <span class="ok-chip">{{ enr.enrollmentStatus }}</span>
                      </div>
                      <h4>{{ enr.courseTitle }}</h4>
                      <p class="muted">{{ enr.deliveryMode }} · {{ enr.duration }}</p>
                      <div class="prog-row">
                        <span>Progress {{ enr.progressPercent }}%</span>
                        <div class="prog-bar"><div [style.width.%]="enr.progressPercent"></div></div>
                      </div>
                    </article>
                  }
                </div>
              }

              @if (interestedCourses().length > 0) {
                <div class="sub-label">★ Saved Courses You Showed Interest In</div>
                <div class="clean-grid-2">
                  @for (c of interestedCourses(); track c.slug) {
                    <article class="sub-card sub-card--interest" (click)="openCourseInterestModal(c)">
                      <div class="sub-top">
                        <span class="soft-chip">{{ c.categoryName }}</span>
                        <span class="amber-chip">★ Saved Interest</span>
                      </div>
                      <h4>{{ c.title }}</h4>
                      <p class="muted">{{ c.duration }} · ₹ {{ courseFee(c.slug, c.publishedFee) | number:'1.0-0' }}</p>
                      <div class="sub-actions" (click)="$event.stopPropagation()">
                        <button type="button" class="pill-btn pill-btn--primary" (click)="openPurchaseDrawer(c)">Buy / Enroll</button>
                        <button type="button" class="link-inline" (click)="publicApi.downloadBrochure(c)">Syllabus ↓</button>
                      </div>
                    </article>
                  }
                </div>
              } @else if (d.enrollments.length === 0) {
                <p class="muted" style="margin: 0 0 12px;">
                  Not enrolled yet? Click any course below to <strong>show interest &amp; save</strong> it to your profile:
                </p>
                <div class="quick-grid">
                  @for (c of catalogCourses().slice(0, 4); track c.slug) {
                    <button type="button" class="quick-tile" (click)="openCourseInterestModal(c)">
                      <strong>{{ c.title }}</strong>
                      <span>{{ c.duration }} · ☆ Show Interest</span>
                    </button>
                  }
                </div>
              }
            </section>

            <!-- ACCORDION #3: SIMPLE DAILY CHECKLIST -->
            <section class="clean-card accordion-card">
              <div class="acc-head-static">
                <span>My Readiness Checklist ({{ completedGoalsCount() }}/{{ studyGoals().length }})</span>
              </div>
              <div class="goal-stack">
                @for (g of studyGoals(); track g.id) {
                  <label class="goal-row" [class.done]="g.done">
                    <input type="checkbox" [checked]="g.done" (change)="toggleStudyGoal(g.id)" />
                    <span>{{ g.text }}</span>
                  </label>
                }
              </div>
              <form (ngSubmit)="addStudyGoal()" class="goal-input-row">
                <input type="text" name="newGoal" [(ngModel)]="newGoalText" placeholder="Add a study task..." />
                <button type="submit" class="pill-btn pill-btn--primary">+ Add</button>
              </form>
            </section>
          }

          <!-- COURSES TAB (ALL 13 COURSES AVAILABLE BEFORE LOGIN) -->
          @if (tab() === 'COURSES') {
            <section class="clean-card head-card">
              <div>
                <h1>All SkillCure Courses ({{ catalogCourses().length }})</h1>
                <p class="muted">Click any course to view curriculum, download syllabus, <strong>Save Interest</strong> or enroll.</p>
              </div>
              <input
                type="search"
                class="clean-search"
                [ngModel]="courseSearchQuery()"
                (ngModelChange)="courseSearchQuery.set($event)"
                placeholder="Search course or skill..."
              />
            </section>

            <div class="chip-bar">
              @for (cat of courseCategories; track cat.key) {
                <button type="button" class="f-pill" [class.active]="selectedCourseCat() === cat.key" (click)="selectedCourseCat.set(cat.key)">
                  {{ cat.label }}
                </button>
              }
            </div>

            <div class="clean-grid-2">
              @for (c of filteredCatalogCourses(); track c.slug) {
                <article class="clean-card course-tile" (click)="openCourseInterestModal(c)">
                  <div class="sub-top">
                    <span class="soft-chip">{{ c.categoryName }}</span>
                    @if (isEnrolled(c.id)) {
                      <span class="ok-chip">✓ Enrolled</span>
                    } @else if (isInterested(c.slug)) {
                      <span class="amber-chip">★ Interested</span>
                    } @else {
                      <span class="muted-chip">{{ c.duration }}</span>
                    }
                  </div>
                  <h3>{{ c.title }}</h3>
                  <p class="muted">{{ c.shortDescription }}</p>
                  <div class="fee-line">
                    <strong>₹ {{ courseFee(c.slug, c.publishedFee) | number:'1.0-0' }}</strong>
                    <span>or ₹ {{ courseEmi(c.slug, c.publishedFee) | number:'1.0-0' }}/mo 0% EMI</span>
                  </div>
                  <div class="sub-actions" (click)="$event.stopPropagation()">
                    <button
                      type="button"
                      class="pill-btn"
                      [class.pill-btn--amber]="!isInterested(c.slug)"
                      [class.pill-btn--saved]="isInterested(c.slug)"
                      [disabled]="savingInterestSlug() === c.slug"
                      (click)="saveInterest(c)"
                    >
                      {{ savingInterestSlug() === c.slug ? 'Saving...' : isInterested(c.slug) ? '★ Saved' : '☆ Show Interest' }}
                    </button>
                    @if (!isEnrolled(c.id)) {
                      <button type="button" class="pill-btn pill-btn--primary" (click)="openPurchaseDrawer(c)">
                        Buy / Enroll →
                      </button>
                    }
                  </div>
                </article>
              }
            </div>
          }

          <!-- APTITUDE PAPERS TAB -->
          @if (tab() === 'APTITUDE') {
            @if (!activePaper()) {
              <section class="clean-card head-card">
                <div>
                  <h1>Aptitude &amp; Interview Papers</h1>
                  <p class="muted">Timed Quant, SQL, Power BI, SAP ERP, and HR drills modeled on NCR partner hiring drives.</p>
                </div>
                <div class="chip-bar">
                  @for (cat of paperCategories; track cat) {
                    <button type="button" class="f-pill" [class.active]="selectedPaperCategory() === cat" (click)="selectedPaperCategory.set(cat)">
                      {{ cat }}
                    </button>
                  }
                </div>
              </section>
              <div class="clean-grid-2">
                @for (p of filteredPapers(); track p.id) {
                  <article class="clean-card course-tile paper-tile">
                    <div class="sub-top">
                      <span class="soft-chip">{{ p.category }}</span>
                      <span class="muted-chip tabular">{{ p.durationMinutes }}m · {{ p.questions.length }} Qs</span>
                    </div>
                    <h3>{{ p.title }}</h3>
                    <p class="muted">{{ p.companyTag }} · {{ p.difficulty }}</p>
                    @if (paperScores()[p.id] !== undefined) {
                      <div class="prog-row">
                        <span>Best Score: {{ paperScores()[p.id] }}%</span>
                        <div class="prog-bar"><div [style.width.%]="paperScores()[p.id]"></div></div>
                      </div>
                    }
                    <div class="sub-actions" style="margin-top: auto;">
                      <button type="button" class="pill-btn pill-btn--primary" (click)="startPaper(p)">
                        {{ paperScores()[p.id] !== undefined ? 'Retake Test →' : 'Start Timed Test →' }}
                      </button>
                    </div>
                  </article>
                }
              </div>
            } @else {
              @let paper = activePaper()!;
              <section class="clean-card quiz-box">
                <div class="sub-top">
                  <div>
                    <span class="soft-chip">{{ paper.category }}</span>
                    <h2 style="margin-top: 6px;">{{ paper.title }}</h2>
                  </div>
                  <div class="hd-right">
                    @if (!paperSubmitted()) { <span class="amber-chip">⏱ {{ formattedTimer() }}</span> }
                    <button type="button" class="pill-btn pill-btn--soft" (click)="exitPaper()">← All Papers</button>
                  </div>
                </div>

                @if (!paperSubmitted()) {
                  <div class="chip-bar" style="margin: 12px 0;">
                    @for (q of paper.questions; track q.id; let qi = $index) {
                      <button
                        type="button"
                        class="q-dot"
                        [class.active]="activeQuestionIndex() === qi"
                        [class.answered]="selectedAnswers()[q.id] !== undefined"
                        (click)="activeQuestionIndex.set(qi)"
                      >Q{{ qi + 1 }}</button>
                    }
                  </div>

                  @let currentQ = paper.questions[activeQuestionIndex()];
                  <div class="sub-card">
                    <small class="muted">Question {{ activeQuestionIndex() + 1 }} of {{ paper.questions.length }}</small>
                    <strong>{{ currentQ.question }}</strong>
                    <div class="clean-grid-2" style="margin-top: 8px;">
                      @for (opt of currentQ.options; track opt; let oi = $index) {
                        <button
                          type="button"
                          class="q-opt"
                          [class.selected]="selectedAnswers()[currentQ.id] === oi"
                          (click)="selectAnswer(currentQ.id, oi)"
                        >
                          <span>{{ optionLetter(oi) }}</span> {{ opt }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="sub-top" style="margin-top: 14px;">
                    <div class="hd-left">
                      <button type="button" class="pill-btn pill-btn--soft" [disabled]="activeQuestionIndex() === 0" (click)="activeQuestionIndex.set(activeQuestionIndex() - 1)">← Prev</button>
                      @if (activeQuestionIndex() < paper.questions.length - 1) {
                        <button type="button" class="pill-btn pill-btn--soft" (click)="activeQuestionIndex.set(activeQuestionIndex() + 1)">Next →</button>
                      }
                    </div>
                    <button type="button" class="pill-btn pill-btn--primary" (click)="submitPaper()">
                      Submit ({{ answeredCount() }}/{{ paper.questions.length }}) →
                    </button>
                  </div>
                } @else {
                  <div class="sub-card sub-card--interest" style="margin: 14px 0;">
                    <h3>Score: {{ lastResultScore() }}% ({{ lastCorrectCount() }}/{{ paper.questions.length }} Correct)</h3>
                    <button type="button" class="pill-btn pill-btn--primary" style="width: fit-content;" (click)="startPaper(paper)">Retake Paper</button>
                  </div>
                  @for (q of paper.questions; track q.id; let qi = $index) {
                    <div class="sub-card" style="margin-bottom: 10px;" [class.sub-card--ok]="selectedAnswers()[q.id] === q.correctIndex">
                      <strong>Q{{ qi + 1 }}. {{ q.question }}</strong>
                      <p class="muted">Answer: {{ optionLetter(q.correctIndex) }}. {{ q.options[q.correctIndex] }}</p>
                      <small class="muted">{{ q.explanation }}</small>
                    </div>
                  }
                }
              </section>
            }
          }

          <!-- WHAT WE DO IN COACHING -->
          @if (tab() === 'COACHING') {
            <section class="clean-card head-card">
              <div>
                <h1>What We Do at SkillCure Academy</h1>
                <p class="muted">Practical lab cohorts, doubt clinics, Saturday capstones, and direct NCR hiring drives.</p>
              </div>
              <button type="button" class="pill-btn pill-btn--primary" (click)="tab.set('SUPPORT')">Book Mentor Slot →</button>
            </section>
            <div class="clean-grid-2">
              @for (item of coachingPractices; track item.step) {
                <article class="clean-card course-tile">
                  <div class="sub-top"><span class="soft-chip">{{ item.badge }}</span><span>{{ item.icon }}</span></div>
                  <h3>{{ item.step }}. {{ item.title }}</h3>
                  <p class="muted">{{ item.description }}</p>
                  <small class="ok-txt">✓ {{ item.highlight }}</small>
                </article>
              }
            </div>
          }

          <!-- MODULES & RECORDINGS LIBRARY -->
          @if (tab() === 'LIBRARY') {
            <section class="clean-card head-card">
              <div>
                <h1>Modules, Recordings &amp; Mentor Notes</h1>
                <p class="muted">Watched {{ watchedCount() }} of {{ recordings().length }} recordings · {{ mentorNotes().length }} live mentor note(s).</p>
              </div>
              <div class="chip-bar">
                @for (mod of recordingModules; track mod) {
                  <button type="button" class="f-pill" [class.active]="selectedRecordingModule() === mod" (click)="selectedRecordingModule.set(mod)">{{ mod }}</button>
                }
              </div>
            </section>

            @if (filteredMentorNotes().length > 0) {
              <section class="clean-card accordion-card">
                <div class="acc-head-static"><span>New Study Notes by SkillCure Mentors</span></div>
                <div class="clean-grid-2">
                  @for (note of filteredMentorNotes(); track note.id) {
                    <article class="sub-card sub-card--interest">
                      <div class="sub-top">
                        <span class="soft-chip">{{ note.moduleName }} · {{ note.durationLabel || 'Mentor Note' }}</span>
                        @if (note.courseTitle) { <span class="muted-chip">{{ note.courseTitle }}</span> }
                      </div>
                      <h4>{{ note.title }}</h4>
                      <small class="muted">By {{ note.mentorName }}</small>
                      @if (note.summary) { <p class="muted">{{ note.summary }}</p> }
                      @if (note.resourceUrl) {
                        <a [href]="note.resourceUrl" target="_blank" rel="noopener noreferrer" class="pill-btn pill-btn--soft" style="width: fit-content;">
                          Open Resource ↗
                        </a>
                      }
                    </article>
                  }
                </div>
              </section>
            }

            @for (rec of filteredRecordings(); track rec.id) {
              <article class="clean-card rec-row" [class.sub-card--ok]="rec.watched">
                <div>
                  <span class="soft-chip">{{ rec.module }} · {{ rec.duration }}</span>
                  <h4 style="margin: 6px 0 2px;">{{ rec.title }}</h4>
                  <small class="muted">{{ rec.mentor }} · 📄 {{ rec.notesTitle }}</small>
                </div>
                <div class="sub-actions">
                  <button type="button" class="pill-btn pill-btn--soft" (click)="toggleRecordingWatched(rec.id)">
                    {{ rec.watched ? '✓ Watched' : 'Mark Watched' }}
                  </button>
                  <button type="button" class="pill-btn pill-btn--primary" (click)="bannerMessage.set('Opened notes: ' + rec.title)">Notes ↓</button>
                </div>
              </article>
            }
          }

          <!-- CAPSTONES & CERT -->
          @if (tab() === 'PROJECTS') {
            <section class="clean-card head-card">
              <div>
                <h1>Capstones &amp; Certificate</h1>
                <p class="muted">Completed {{ completedCapstonesCount() }} / {{ capstones().length }} portfolio projects.</p>
              </div>
              <a routerLink="/certificate" class="pill-btn pill-btn--soft">Verify Certificate →</a>
            </section>
            <div class="clean-grid-2">
              @for (proj of capstones(); track proj.id) {
                <article class="clean-card course-tile">
                  <div class="sub-top"><span class="soft-chip">{{ proj.tools }}</span><span class="ok-chip">{{ proj.status }}</span></div>
                  <h3>{{ proj.title }}</h3>
                  <p class="muted">{{ proj.mentorFeedback }}</p>
                  @if (proj.status === 'COMPLETED' && proj.submissionUrl) {
                    <small class="ok-txt">Submitted: {{ proj.submissionUrl }}</small>
                  } @else {
                    <div class="goal-input-row">
                      <input type="url" placeholder="GitHub / Power BI link..." [value]="projectLinks()[proj.id] || ''" (input)="setProjectLink(proj.id, $any($event.target).value)" />
                      <button type="button" class="pill-btn pill-btn--primary" (click)="submitCapstone(proj.id)">Submit</button>
                    </div>
                  }
                </article>
              }
            </div>
          }

          <!-- HIRING DRIVES -->
          @if (tab() === 'JOBS') {
            <section class="clean-card head-card">
              <h1>Partner Hiring Drives</h1>
              <div class="chip-bar">
                <button type="button" class="f-pill" [class.active]="jobFilter() === 'ALL'" (click)="jobFilter.set('ALL')">All</button>
                <button type="button" class="f-pill" [class.active]="jobFilter() === 'OPEN'" (click)="jobFilter.set('OPEN')">Open</button>
                <button type="button" class="f-pill" [class.active]="jobFilter() === 'APPLIED'" (click)="jobFilter.set('APPLIED')">Applied</button>
              </div>
            </section>
            <div class="clean-grid-2">
              @for (job of filteredJobs(); track job.jobId) {
                <article class="clean-card course-tile">
                  <div class="sub-top"><span class="soft-chip">{{ job.companyName }}</span>@if (job.applied) { <span class="ok-chip">{{ job.applicationStatus }}</span> }</div>
                  <h3>{{ job.roleTitle }}</h3>
                  <p class="muted">{{ job.location }} · {{ job.ctcRange || 'Competitive CTC' }}</p>
                  <button type="button" class="pill-btn pill-btn--primary" style="width: fit-content;" [disabled]="job.applied || busyId() === job.jobId" (click)="applyJob(job.jobId)">
                    {{ job.applied ? 'Applied' : 'Apply Now →' }}
                  </button>
                </article>
              }
            </div>
          }

          <!-- COUNSELLOR, SUPPORT & PROFILE -->
          @if (tab() === 'SUPPORT' || tab() === 'PROFILE') {
            <section class="clean-card accordion-card">
              <div class="sub-top" style="margin-bottom: 14px;">
                <div>
                  <h2>My Student Profile</h2>
                  <p class="muted">Account details synced with SkillCure Academy Noida</p>
                </div>
                <a routerLink="/student/onboarding" class="pill-btn pill-btn--soft">Edit Onboarding →</a>
              </div>
              <div class="prof-grid">
                <div><span>Full Name</span><strong>{{ d.profile.fullName }}</strong></div>
                <div><span>Email Address</span><strong>{{ d.profile.email }}</strong></div>
                <div><span>Mobile Number</span><strong>{{ d.profile.phone || '—' }}</strong></div>
                <div><span>City</span><strong>{{ d.profile.city || 'Noida' }}</strong></div>
                <div><span>Target Course / Track</span><strong>{{ d.profile.interestedCourseTitle || d.profile.careerTrack || 'Not selected' }}</strong></div>
                <div><span>Saved Interest Shortlist</span><strong>{{ interestedCourses().length }} Course(s)</strong></div>
              </div>
            </section>

            <section class="clean-card accordion-card">
              <h2 style="margin-bottom: 4px;">Book 1-on-1 Counselling or Doubt Slot</h2>
              <p class="muted" style="margin-bottom: 16px;">Need syllabus guidance, batch timings, or mentor help? Schedule a quick session.</p>
              <form (ngSubmit)="submitSupportTicket()" class="counsellor-form">
                <div class="clean-grid-2">
                  <div class="f-field">
                    <label for="supType">Request Type</label>
                    <select id="supType" name="supType" [(ngModel)]="supportType" class="sc-select">
                      <option value="MENTOR_DOUBT">1-on-1 Counselling &amp; Doubt</option>
                      <option value="BACKUP_CLASS">Repeat Backup Class</option>
                      <option value="PLACEMENT_PREP">Mock Interview Slot</option>
                    </select>
                  </div>
                  <div class="f-field">
                    <label for="supSlot">Preferred Mode &amp; Timing</label>
                    <select id="supSlot" name="supSlot" [(ngModel)]="supportSlot" class="sc-select">
                      <option value="Weekday Evening 7:00 PM (Live Zoom)">Evening 7:00 PM · Live Zoom</option>
                      <option value="Saturday 11:00 AM (Noida Sector 2 Lab)">Saturday 11:00 AM · Noida Sec 2</option>
                      <option value="Morning 10:00 AM Hybrid Batch">Morning 10:00 AM · Hybrid</option>
                    </select>
                  </div>
                </div>
                <div class="f-field">
                  <label for="supSubj">Course or Topic *</label>
                  <input id="supSubj" name="supSubj" [(ngModel)]="supportSubject" class="sc-input" placeholder="e.g., SAP MM batch timings, Data Analytics syllabus, or DAX doubt" required />
                </div>
                <button type="submit" class="pill-btn pill-btn--primary" style="width: fit-content;">Submit Request →</button>
              </form>
            </section>

            <section class="clean-card accordion-card">
              <h2 style="margin-bottom: 12px;">My Scheduled Requests ({{ supportTickets().length }})</h2>
              <div class="goal-stack">
                @for (tk of supportTickets(); track tk.id) {
                  <div class="sub-card">
                    <div class="sub-top">
                      <span class="soft-chip">{{ tk.type }}</span>
                      <span class="ok-chip">{{ tk.status }}</span>
                    </div>
                    <strong>{{ tk.subject }}</strong>
                    <small class="muted">{{ tk.preferredSlot }} · {{ tk.createdAt }}</small>
                  </div>
                }
              </div>
            </section>
          }
          }
        }
      </main>
    </div>

    <!-- COURSE DETAILS & SAVE INTEREST MODAL -->
    @if (selectedCourseModal(); as viewCourse) {
      <div class="modal-backdrop" (click)="selectedCourseModal.set(null)">
        <div class="clean-modal clean-card" (click)="$event.stopPropagation()">
          <div class="sub-top">
            <span class="soft-chip">{{ viewCourse.categoryName }} · {{ viewCourse.level }}</span>
            <button type="button" class="close-x" (click)="selectedCourseModal.set(null)">✕</button>
          </div>
          <h2>{{ viewCourse.title }}</h2>
          <p class="muted">{{ viewCourse.duration }} · {{ viewCourse.deliveryMode }}</p>
          <p style="font-size: 0.9rem; margin: 0;">{{ viewCourse.shortDescription }}</p>

          <div class="fee-line">
            <strong>₹ {{ courseFee(viewCourse.slug, viewCourse.publishedFee) | number:'1.0-0' }}</strong>
            <span>0% EMI ₹ {{ courseEmi(viewCourse.slug, viewCourse.publishedFee) | number:'1.0-0' }}/mo</span>
          </div>

          <input
            type="text"
            class="sc-input"
            [(ngModel)]="interestNote"
            placeholder="Optional note / preferred timing (saved with interest)..."
          />

          <div class="sub-actions">
            <button
              type="button"
              class="pill-btn pill-btn--amber"
              [disabled]="savingInterestSlug() === viewCourse.slug"
              (click)="saveInterest(viewCourse, true)"
            >
              {{ savingInterestSlug() === viewCourse.slug ? 'Saving...' : '★ Show Interest & Save' }}
            </button>
            <button type="button" class="pill-btn pill-btn--soft" (click)="publicApi.downloadBrochure(viewCourse)">Syllabus ↓</button>
            @if (!isEnrolled(viewCourse.id)) {
              <button type="button" class="pill-btn pill-btn--primary" (click)="switchModalToBuy(viewCourse)">Buy Course →</button>
            }
          </div>
        </div>
      </div>
    }

    <!-- PURCHASE CHECKOUT MODAL -->
    @if (checkoutCourse(); as buyCourse) {
      <div class="modal-backdrop" (click)="checkoutCourse.set(null)">
        <div class="clean-modal clean-card" (click)="$event.stopPropagation()">
          <div class="sub-top">
            <span class="soft-chip">VERIFIED ENROLLMENT</span>
            <button type="button" class="close-x" (click)="checkoutCourse.set(null)">✕</button>
          </div>
          <h2>{{ buyCourse.title }}</h2>
          <div class="clean-grid-2">
            <button type="button" class="quick-tile" [class.active-opt]="checkoutMode() === 'OFFLINE'" (click)="checkoutMode.set('OFFLINE')">🏛️ Noida Sec-2 Lab</button>
            <button type="button" class="quick-tile" [class.active-opt]="checkoutMode() === 'ONLINE'" (click)="checkoutMode.set('ONLINE')">💻 Live Online</button>
            <button type="button" class="quick-tile" [class.active-opt]="checkoutPlan() === 'FULL'" (click)="checkoutPlan.set('FULL')">
              <strong>Full Pay (10% Off)</strong><span>₹ {{ fullDiscountedFee() | number:'1.0-0' }}</span>
            </button>
            <button type="button" class="quick-tile" [class.active-opt]="checkoutPlan() === 'EMI'" (click)="checkoutPlan.set('EMI')">
              <strong>0% EMI</strong><span>₹ {{ courseEmi(buyCourse.slug, buyCourse.publishedFee) | number:'1.0-0' }}/mo</span>
            </button>
          </div>
          <button type="button" class="pill-btn pill-btn--primary" style="width: 100%; justify-content: center; padding: 12px;" [disabled]="busyId() === buyCourse.id" (click)="confirmCoursePurchase()">
            {{ busyId() === buyCourse.id ? 'Activating...' : 'Confirm & Unlock (₹ ' + (checkoutPayableNow() | number:'1.0-0') + ') →' }}
          </button>
        </div>
      </div>
    }

    <!-- INTERACTIVE AI & TEMPLATE VIDEO MODAL -->
    @if (activeVideo(); as vid) {
      <div class="modal-backdrop" (click)="activeVideo.set(null)">
        <div class="video-modal clean-card" (click)="$event.stopPropagation()">
          <div class="sub-top">
            <span class="soft-chip">{{ vid.badge }}</span>
            <button type="button" class="close-x" (click)="activeVideo.set(null)" aria-label="Close video">✕</button>
          </div>
          <h2>{{ vid.title }}</h2>
          <p class="muted">{{ vid.subtitle }}</p>

          <video
            #roadmapPlayer
            class="vid-player"
            [src]="vid.videoUrl"
            [poster]="vid.posterUrl"
            controls
            autoplay
            playsinline
          ></video>

          <div class="vid-chapters">
            <span>Jump to chapter:</span>
            @for (ch of vid.chapters; track ch.time) {
              <button type="button" class="f-pill" (click)="seekVideo(roadmapPlayer, ch.time)">
                {{ ch.label }}
              </button>
            }
          </div>

          <div class="sub-top" style="margin-top: 4px;">
            <button
              type="button"
              class="pill-btn pill-btn--soft"
              (click)="openVideo(vid.id === 'ai-roadmap' ? 'interview-prep' : 'ai-roadmap')"
            >
              Switch Video ⇄
            </button>
            <button
              type="button"
              class="pill-btn pill-btn--primary"
              (click)="tab.set(vid.ctaTab); activeVideo.set(null)"
            >
              {{ vid.ctaLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block; background: #f8fafc; min-height: 100vh; color: #0f172a;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    h1, h2, h3, h4 {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
      font-weight: 600; letter-spacing: -0.02em; line-height: 1.3; color: #0f172a; margin: 0;
    }
    .tabular { font-variant-numeric: tabular-nums; }
    .stu-header {
      position: fixed; top: 0; left: 0; right: 0; z-index: 450; height: 60px; padding: 0 22px;
      background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(10px);
      border-bottom: 1px solid #e2e8f0;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .hd-left, .hd-right { display: flex; align-items: center; gap: 10px; }
    .rail-btn {
      width: 34px; height: 34px; border-radius: 9px; border: 1px solid #e2e8f0;
      background: #ffffff; color: #334155; cursor: pointer; font-weight: 600;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .rail-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .hd-brand { display: flex; align-items: center; gap: 9px; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 1rem; color: #0f172a; letter-spacing: -0.02em; }
    .hd-brand strong { color: #025ce0; font-weight: 700; }
    .hd-otp { border: 1px solid #bfdbfe; background: #eff6ff; color: #025ce0; font-size: 0.76rem; font-weight: 600; padding: 6px 12px; border-radius: 999px; cursor: pointer; font-family: inherit; }
    .hd-user { display: inline-flex; align-items: center; gap: 8px; border: 1px solid #e2e8f0; background: #fff; padding: 3px 11px 3px 4px; border-radius: 999px; cursor: pointer; font-family: inherit; transition: border-color 0.15s ease; }
    .hd-user:hover { border-color: #cbd5e1; }
    .hd-avatar { width: 26px; height: 26px; border-radius: 999px; background: linear-gradient(135deg, #04377f, #025ce0); color: #fff; font-size: 0.71rem; font-weight: 700; display: grid; place-items: center; }
    .hd-name { font-size: 0.81rem; font-weight: 500; color: #1e293b; }
    .hd-logout { border: none; background: transparent; color: #64748b; font-size: 0.79rem; font-weight: 500; cursor: pointer; font-family: inherit; }
    .hd-logout:hover { color: #dc2626; }

    /* 2-COLUMN CLEAN LAYOUT */
    .stu-shell {
      display: grid; grid-template-columns: 232px minmax(0, 1fr);
      padding-top: 60px; min-height: 100vh; transition: grid-template-columns 0.22s ease;
    }
    .stu-shell.is-collapsed { grid-template-columns: 68px minmax(0, 1fr); }
    .stu-shell.is-collapsed:has(.stu-sidebar:hover) { grid-template-columns: 232px minmax(0, 1fr); }

    .stu-sidebar {
      position: sticky; top: 60px; height: calc(100vh - 60px); background: #ffffff;
      border-right: 1px solid #e2e8f0; padding: 16px 10px; display: flex; flex-direction: column;
      overflow-y: auto; scrollbar-width: none;
    }
    .stu-sidebar::-webkit-scrollbar { display: none; }
    .stu-sidebar.collapsed:not(:hover) .lbl,
    .stu-sidebar.collapsed:not(:hover) .sb-section-lbl { display: none; }
    .stu-sidebar.collapsed:not(:hover) .sb-menu button,
    .stu-sidebar.collapsed:not(:hover) .sb-ext { justify-content: center; padding: 10px; }

    .sb-section-lbl { font-size: 0.69rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: #94a3b8; padding: 14px 12px 5px; }
    .sb-menu { display: grid; gap: 3px; }
    .sb-menu button, .sb-ext {
      display: flex; align-items: center; gap: 11px; width: 100%; border: none; text-align: left;
      background: transparent; color: #475569; padding: 9px 12px; border-radius: 10px;
      font-family: inherit; font-size: 0.855rem; font-weight: 500; cursor: pointer; white-space: nowrap;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .sb-menu button:hover, .sb-ext:hover { background: #f1f5f9; color: #0f172a; }
    .sb-menu button.active { background: #eff6ff; color: #025ce0; font-weight: 600; }
    .nav-svg { width: 17px; height: 17px; flex-shrink: 0; color: inherit; }
    .sb-bottom { margin-top: auto; padding-top: 10px; border-top: 1px solid #f1f5f9; }

    /* MAIN WORKSPACE */
    .stu-main { padding: 26px 32px 60px; display: grid; gap: 18px; align-content: start; min-width: 0; max-width: 1120px; width: 100%; }
    .clean-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; }
    .greet-card { padding: 22px 24px; }
    .greet-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .greet-card h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 4px; }
    .counselling-link { border: none; background: none; padding: 0; color: #025ce0; font-size: 0.88rem; font-weight: 600; cursor: pointer; font-family: inherit; }
    .greet-intro { margin: 12px 0 0; font-size: 0.9rem; color: #475569; line-height: 1.58; }

    .accordion-card { padding: 18px 22px; }
    .acc-head, .acc-head-static {
      width: 100%; border: none; background: transparent; padding: 0; display: flex;
      justify-content: space-between; align-items: center; font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.08rem; font-weight: 700; color: #0f172a; margin-bottom: 14px;
    }
    .acc-head { cursor: pointer; }
    .acc-chev { font-size: 1.1rem; transition: transform 0.2s ease; }
    .acc-chev.flipped { transform: rotate(180deg); }

    .roadmap-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .rm-col { display: grid; gap: 10px; justify-items: center; }
    .step-dot { width: 28px; height: 28px; border-radius: 999px; background: #f1f5f9; color: #334155; font-size: 0.8rem; font-weight: 700; display: grid; place-items: center; }
    .visual-card {
      position: relative; width: 100%; min-height: 204px; border-radius: 14px; overflow: hidden;
      padding: 20px; color: #fff; cursor: pointer; display: flex; align-items: center;
      background-color: #071738; background-size: cover; background-position: center right;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .visual-card:hover { transform: translateY(-3px); box-shadow: 0 14px 28px -10px rgba(2, 92, 224, 0.38); }
    .vc-overlay {
      position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, rgba(4, 18, 48, 0.94) 0%, rgba(4, 18, 48, 0.72) 52%, transparent 100%);
    }
    .vc-copy { position: relative; z-index: 2; max-width: 60%; display: grid; gap: 6px; padding-bottom: 34px; }
    .vc-brand { font-size: 0.68rem; font-weight: 700; color: #3ca0f4; text-transform: uppercase; letter-spacing: 0.08em; }
    .vc-copy h3 { font-size: 1.04rem; font-weight: 600; color: #fff; line-height: 1.28; }
    .vc-copy p { margin: 0; font-size: 0.76rem; color: #cbd5e1; line-height: 1.42; }
    .vc-play {
      position: absolute; left: 20px; bottom: 16px; z-index: 2; font-size: 0.75rem; font-weight: 600;
      background: rgba(2, 92, 224, 0.85); color: #fff; padding: 5px 12px; border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.25); backdrop-filter: blur(4px);
    }
    .video-modal { width: min(680px, 100%); padding: 22px; display: grid; gap: 10px; }
    .vid-player { width: 100%; border-radius: 12px; background: #040e24; aspect-ratio: 16 / 9; display: block; }
    .vid-chapters { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; font-size: 0.78rem; color: #64748b; }

    .clean-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .sub-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px; display: grid; gap: 8px; background: #fff; }
    .sub-card--interest { border-top: 3px solid #f59e0b; cursor: pointer; }
    .sub-card--ok { border-color: #bbf7d0; background: #f0fdf4; }
    .sub-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .soft-chip { font-size: 0.7rem; font-weight: 700; color: #025ce0; background: #eff6ff; padding: 3px 9px; border-radius: 999px; }
    .ok-chip { font-size: 0.7rem; font-weight: 700; color: #059669; background: #ecfdf5; padding: 3px 9px; border-radius: 999px; }
    .amber-chip { font-size: 0.7rem; font-weight: 700; color: #b45309; background: #fffbeb; padding: 3px 9px; border-radius: 999px; }
    .muted-chip { font-size: 0.72rem; font-weight: 600; color: #64748b; }
    .muted { margin: 0; font-size: 0.84rem; color: #64748b; }
    .ok-txt { color: #059669; font-weight: 600; font-size: 0.78rem; }

    .prog-row { font-size: 0.78rem; font-weight: 600; color: #475569; }
    .prog-bar { height: 7px; border-radius: 999px; background: #e2e8f0; margin-top: 4px; overflow: hidden; }
    .prog-bar div { height: 100%; background: #025ce0; }

    .sub-label { font-size: 0.82rem; font-weight: 700; color: #0f172a; margin: 14px 0 8px; }
    .quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .quick-tile {
      border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 11px; padding: 12px;
      text-align: left; cursor: pointer; font-family: inherit; display: grid; gap: 3px;
    }
    .quick-tile:hover, .quick-tile.active-opt { border-color: #025ce0; background: #eff6ff; }
    .quick-tile strong { font-size: 0.86rem; color: #0f172a; }
    .quick-tile span { font-size: 0.74rem; color: #025ce0; font-weight: 600; }

    .goal-stack { display: grid; gap: 8px; }
    .goal-row { display: flex; align-items: center; gap: 9px; font-size: 0.85rem; padding: 7px 10px; border-radius: 9px; background: #f8fafc; cursor: pointer; }
    .goal-row.done span { text-decoration: line-through; color: #94a3b8; }
    .goal-input-row { display: flex; gap: 8px; margin-top: 10px; }
    .goal-input-row input { flex: 1; min-width: 0; border: 1px solid #e2e8f0; border-radius: 9px; padding: 7px 11px; font-size: 0.83rem; font-family: inherit; }

    .head-card { padding: 18px 22px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    .head-card h1 { font-size: 1.25rem; font-weight: 600; margin-bottom: 3px; }
    .clean-search { border: 1px solid #e2e8f0; border-radius: 999px; padding: 7px 14px; font-size: 0.83rem; min-width: 220px; font-family: inherit; }
    .chip-bar { display: flex; flex-wrap: wrap; gap: 6px; }
    .f-pill { border: 1px solid #e2e8f0; background: #fff; color: #475569; padding: 6px 12px; border-radius: 999px; font-size: 0.77rem; font-weight: 500; cursor: pointer; font-family: inherit; transition: all 0.15s ease; }
    .f-pill:hover { border-color: #93c5fd; color: #025ce0; }
    .f-pill.active { background: #025ce0; border-color: #025ce0; color: #fff; font-weight: 600; }
    .course-tile {
      padding: 20px; display: flex; flex-direction: column; gap: 10px; cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }
    .course-tile:hover { transform: translateY(-2px); border-color: #93c5fd; box-shadow: 0 12px 26px -12px rgba(2, 92, 224, 0.16); }
    .course-tile h3 { font-size: 1.03rem; font-weight: 600; }
    .paper-tile { cursor: default; border-top: 3px solid #dbeafe; }
    .paper-tile:hover { border-top-color: #025ce0; }
    .fee-line { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
    .fee-line strong { font-size: 1.02rem; font-weight: 600; }
    .fee-line span { font-size: 0.78rem; color: #059669; font-weight: 600; }
    .sub-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 4px; }

    .pill-btn {
      border: 1px solid transparent; border-radius: 9px; padding: 8px 14px; font-family: inherit;
      font-size: 0.8rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .pill-btn:hover { transform: translateY(-1px); }
    .pill-btn--primary { background: linear-gradient(135deg, #04377f 0%, #025ce0 100%); color: #fff; box-shadow: 0 6px 14px -6px rgba(2, 92, 224, 0.45); }
    .pill-btn--soft { background: #eff6ff; color: #025ce0; }
    .pill-btn--amber { background: #fffbeb; border-color: #fde68a; color: #b45309; }
    .pill-btn--saved { background: #f59e0b; color: #fff; }
    .link-inline { border: none; background: none; color: #025ce0; font-size: 0.8rem; font-weight: 600; cursor: pointer; font-family: inherit; }

    .rec-row { padding: 15px 18px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    .quiz-box { padding: 20px; }
    .q-dot { border: 1px solid #e2e8f0; background: #fff; padding: 5px 10px; border-radius: 7px; font-size: 0.76rem; font-weight: 600; cursor: pointer; font-family: inherit; }
    .q-dot.answered { background: #ecfdf5; color: #059669; }
    .q-dot.active { background: #025ce0; color: #fff; border-color: #025ce0; }
    .q-opt { border: 1px solid #e2e8f0; background: #fff; border-radius: 9px; padding: 10px 12px; text-align: left; cursor: pointer; font-family: inherit; font-size: 0.84rem; display: flex; gap: 8px; transition: border-color 0.15s ease; }
    .q-opt.selected { border-color: #025ce0; background: #eff6ff; font-weight: 600; }

    /* RIGHT CONGRATS / SHORTLIST COLUMN */
    .prof-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .prof-grid div { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 11px 14px; min-width: 0; }
    .prof-grid span { display: block; font-size: 0.72rem; color: #64748b; margin-bottom: 3px; }
    .prof-grid strong { font-size: 0.88rem; color: #0f172a; word-break: break-word; }
    .counsellor-form { display: grid; gap: 12px; }
    .f-field { display: grid; gap: 5px; }
    .f-field label { font-size: 0.77rem; font-weight: 600; color: #475569; }

    .toast-clean { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 10px 14px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; font-size: 0.84rem; font-weight: 600; }
    .toast-clean button { border: none; background: none; cursor: pointer; color: #065f46; font-weight: 800; }
    .loading-box { padding: 36px; text-align: center; color: #64748b; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(3px); display: grid; place-items: center; padding: 16px; z-index: 600; }
    .clean-modal { width: min(490px, 100%); padding: 22px; display: grid; gap: 12px; }
    .close-x { border: none; background: #f1f5f9; width: 30px; height: 30px; border-radius: 999px; cursor: pointer; font-weight: 700; }

    @media (max-width: 820px) {
      .stu-shell, .stu-shell.is-collapsed, .stu-shell.is-collapsed:has(.stu-sidebar:hover) { grid-template-columns: 1fr; }
      .stu-sidebar { position: static; height: auto; border-right: none; border-bottom: 1px solid #e2e8f0; }
      .sb-menu { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .stu-sidebar.collapsed:not(:hover) .lbl { display: inline; }
      .roadmap-cards, .clean-grid-2, .quick-grid, .prof-grid { grid-template-columns: 1fr; }
      .stu-main { padding: 16px 14px 48px; }
    }
  `]
})
export class StudentDashboardComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly portalApi = inject(PortalApiService);
  readonly publicApi = inject(PublicApiService);
  private readonly route = inject(ActivatedRoute);

  readonly data = signal<StudentDashboardData | null>(null);
  readonly loading = signal(true);
  readonly tab = signal<PortalTab>('LEARNING');
  readonly sidebarCollapsed = signal(false);
  readonly roadmapOpen = signal(true);
  readonly busyId = signal<number | null>(null);
  readonly savingInterestSlug = signal<string | null>(null);
  readonly bannerMessage = signal<string | null>(null);

  readonly publicCourses = signal<CourseSummary[]>(FALLBACK_COURSES);
  readonly selectedCourseCat = signal('ALL');
  readonly courseSearchQuery = signal('');
  readonly interestedSlugs = signal<string[]>([]);
  readonly selectedCourseModal = signal<CourseSummary | null>(null);
  interestNote = '';

  readonly courseCategories = [
    { key: 'ALL', label: 'All 13 Courses' },
    { key: 'data-ai', label: 'Data & AI' },
    { key: 'digital-creative', label: 'Digital & Creative' },
    { key: 'sap-accounting', label: 'SAP & Accounting' },
    { key: 'cloud-career', label: 'Cloud & Career' }
  ];

  readonly studyGoals = signal<StudyGoalItem[]>([
    { id: 1, text: 'Explore courses & save interest in your target track', done: false },
    { id: 2, text: 'Attempt 1 Timed Placement Aptitude Paper', done: false },
    { id: 3, text: 'Upload resume in Profile for partner hiring drives', done: false }
  ]);
  newGoalText = '';

  readonly recordingModules = ['All', 'Excel', 'SQL', 'Power BI', 'Python & AI', 'SAP ERP', 'Digital Marketing', 'Placement Prep'];
  readonly selectedRecordingModule = signal('All');
  readonly mentorNotes = signal<MentorNoteItem[]>([]);
  readonly recordings = signal<StudentRecordingItem[]>(DEMO_RECORDINGS.map((r) => ({ ...r })));

  readonly capstones = signal<StudentCapstoneItem[]>(DEMO_CAPSTONES.map((c) => ({ ...c })));
  readonly projectLinks = signal<Record<number, string>>({});

  readonly papers = signal<AptitudePaper[]>(DEMO_APTITUDE_PAPERS);
  readonly paperCategories = ['All', 'Quant & Logic', 'SQL & Analytics', 'Verbal & HR', 'Finance & ERP'];
  readonly selectedPaperCategory = signal('All');
  readonly activePaper = signal<AptitudePaper | null>(null);
  readonly activeQuestionIndex = signal(0);
  readonly selectedAnswers = signal<Record<number, number>>({});
  readonly paperSubmitted = signal(false);
  readonly paperScores = signal<Record<number, number>>({});
  readonly secondsLeft = signal(0);
  private timerHandle: ReturnType<typeof setInterval> | null = null;

  readonly coachingPractices = COACHING_PRACTICES;
  readonly activeVideo = signal<RoadmapVideo | null>(null);
  readonly roadmapVideos: RoadmapVideo[] = [
    {
      id: 'ai-roadmap',
      badge: 'AI ROADMAP VIDEO',
      title: 'SkillCure AI & Career Roadmap Walkthrough',
      subtitle: 'See how live hybrid labs, 15+ corporate capstones, and 1-year backup take you from basics to offers.',
      videoUrl: '/assets/videos/ai-roadmap-video.mp4',
      posterUrl: '/assets/videos/thumb-ai-roadmap.jpg',
      ctaLabel: 'Open Coaching Method →',
      ctaTab: 'COACHING',
      chapters: [
        { time: 0, label: '0:00 Intro' },
        { time: 5, label: '0:05 Practical Tool Labs' },
        { time: 10, label: '0:10 Partner Hiring Drives' }
      ]
    },
    {
      id: 'interview-prep',
      badge: 'TEMPLATE INTERVIEW GUIDE',
      title: 'How to Clear Tech & Aptitude Interviews',
      subtitle: 'Walk through timed aptitude drills, dashboard defense, and mock HR panels at SkillCure.',
      videoUrl: '/assets/videos/interview-prep-video.mp4',
      posterUrl: '/assets/videos/thumb-interview-prep.jpg',
      ctaLabel: 'Start Timed Test →',
      ctaTab: 'APTITUDE',
      chapters: [
        { time: 0, label: '0:00 Overview' },
        { time: 5, label: '0:05 Company Papers' },
        { time: 10, label: '0:10 Mock Panels' }
      ]
    }
  ];
  readonly checkoutCourse = signal<CourseSummary | null>(null);
  readonly checkoutMode = signal<'OFFLINE' | 'ONLINE'>('OFFLINE');
  readonly checkoutPlan = signal<'FULL' | 'EMI'>('EMI');

  readonly jobFilter = signal<'ALL' | 'APPLIED' | 'OPEN'>('ALL');
  readonly supportTickets = signal<StudentSupportTicket[]>(DEMO_SUPPORT_TICKETS.map((t) => ({ ...t })));
  supportType: StudentSupportTicket['type'] = 'MENTOR_DOUBT';
  supportSubject = '';
  supportSlot = 'Saturday 11:00 AM (Noida Sector 2 Lab)';

  readonly catalogCourses = computed<CourseSummary[]>(() => {
    const map = new Map<string, CourseSummary>();
    for (const c of FALLBACK_COURSES) map.set(c.slug, c);
    for (const c of this.publicCourses()) {
      const existing = map.get(c.slug);
      map.set(c.slug, existing ? { ...existing, ...c, techStack: c.techStack ?? existing.techStack } : c);
    }
    for (const c of this.data()?.recommendedCourses ?? []) {
      const existing = map.get(c.slug);
      map.set(c.slug, existing ? { ...existing, ...c } : { ...c, brochureUrl: `/courses/${c.slug}` });
    }
    return Array.from(map.values());
  });

  readonly filteredCatalogCourses = computed(() => {
    const cat = this.selectedCourseCat();
    const q = this.courseSearchQuery().trim().toLowerCase();
    return this.catalogCourses().filter((c) => {
      if (cat !== 'ALL' && c.categorySlug !== cat) return false;
      if (!q) return true;
      return `${c.title} ${c.categoryName} ${c.shortDescription}`.toLowerCase().includes(q);
    });
  });

  readonly interestedCourses = computed(() => {
    const slugs = this.interestedSlugs();
    return this.catalogCourses().filter((c) => slugs.includes(c.slug));
  });

  readonly completedGoalsCount = computed(() => this.studyGoals().filter((g) => g.done).length);
  readonly watchedCount = computed(() => this.recordings().filter((r) => r.watched).length);
  readonly completedCapstonesCount = computed(() => this.capstones().filter((c) => c.status === 'COMPLETED').length);
  readonly answeredCount = computed(() => Object.keys(this.selectedAnswers()).length);
  readonly lastCorrectCount = computed(() => {
    const p = this.activePaper();
    return p ? p.questions.filter((q) => this.selectedAnswers()[q.id] === q.correctIndex).length : 0;
  });
  readonly lastResultScore = computed(() => {
    const p = this.activePaper();
    return !p || !p.questions.length ? 0 : Math.round((this.lastCorrectCount() / p.questions.length) * 100);
  });
  readonly filteredRecordings = computed(() => {
    const mod = this.selectedRecordingModule();
    return mod === 'All' ? this.recordings() : this.recordings().filter((r) => r.module === mod);
  });
  readonly filteredMentorNotes = computed(() => {
    const mod = this.selectedRecordingModule();
    return mod === 'All' ? this.mentorNotes() : this.mentorNotes().filter((n) => n.moduleName === mod);
  });
  readonly filteredJobs = computed(() => {
    const drives = this.data()?.placementDrives ?? [];
    const f = this.jobFilter();
    if (f === 'APPLIED') return drives.filter((d) => d.applied);
    if (f === 'OPEN') return drives.filter((d) => !d.applied);
    return drives;
  });
  readonly filteredPapers = computed(() => {
    const cat = this.selectedPaperCategory();
    return cat === 'All' ? this.papers() : this.papers().filter((p) => p.category === cat);
  });

  ngOnInit(): void {
    this.restoreLocalStudentState();
    this.publicApi.getCourses().subscribe((list) => {
      if (list?.length) this.publicCourses.set(list);
    });
    this.portalApi.getPublicMentorNotes().subscribe((notes) => {
      if (notes?.length) this.mentorNotes.set(notes);
    });
    this.portalApi.getPublicAptitudePapers().subscribe((mentorPapers) => {
      const valid = (mentorPapers ?? []).filter((mp) => mp.questions && mp.questions.length > 0);
      if (valid.length > 0) {
        const mapped: AptitudePaper[] = valid.map((mp) => ({
          id: 10000 + mp.id,
          title: mp.title,
          category: (['Quant & Logic', 'SQL & Analytics', 'Verbal & HR', 'Finance & ERP'].includes(mp.category)
            ? mp.category
            : 'SQL & Analytics') as AptitudePaper['category'],
          durationMinutes: mp.durationMinutes,
          difficulty: (['Beginner', 'Placement Level', 'Interview Drill', 'Consultant Track'].includes(mp.difficulty)
            ? mp.difficulty
            : 'Interview Drill') as AptitudePaper['difficulty'],
          companyTag: mp.companyTag,
          questions: mp.questions
        }));
        this.papers.set([...mapped, ...DEMO_APTITUDE_PAPERS]);
      }
    });
    this.loadDashboard();

    this.route.queryParamMap.subscribe((params) => {
      const requestedTab = params.get('tab') as PortalTab | null;
      const buySlug = params.get('buy');
      if (requestedTab) this.tab.set(requestedTab);
      if (buySlug) {
        this.tab.set('COURSES');
        this.openCourseBySlug(buySlug);
      }
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  firstName(): string {
    const name = this.data()?.profile?.fullName || this.auth.user()?.fullName || 'Learner';
    return name.trim().split(' ')[0] || 'Learner';
  }

  shortTrackName(): string {
    return this.data()?.profile?.interestedCourseTitle || this.data()?.profile?.careerTrack || 'Tech & Analytics';
  }

  trackIntro(): string {
    const track = this.shortTrackName();
    return `To build a strong career in ${track}, master practical tools, live projects, and interview rounds with SkillCure mentors. Start with your roadmap or shortlist courses below:`;
  }

  openVideo(id: 'ai-roadmap' | 'interview-prep'): void {
    const found = this.roadmapVideos.find((v) => v.id === id) ?? this.roadmapVideos[0];
    this.activeVideo.set(found);
  }

  seekVideo(videoEl: HTMLVideoElement, seconds: number): void {
    videoEl.currentTime = seconds;
    void videoEl.play();
  }

  private storageKey(suffix: string): string {
    const uid = this.auth.user()?.id ?? 'demo';
    return `sc_${suffix}_${uid}`;
  }

  private restoreLocalStudentState(): void {
    try {
      const savedSlugs = localStorage.getItem(this.storageKey('interests'));
      if (savedSlugs) this.interestedSlugs.set(JSON.parse(savedSlugs));
      const savedGoals = localStorage.getItem(this.storageKey('goals'));
      if (savedGoals) this.studyGoals.set(JSON.parse(savedGoals));
    } catch {
      // ignore storage errors
    }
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
        const profileInterestTitle = res.profile?.interestedCourseTitle;
        if (profileInterestTitle) {
          const match = this.catalogCourses().find((c) => c.title === profileInterestTitle);
          if (match && !this.interestedSlugs().includes(match.slug)) {
            this.interestedSlugs.update((arr) => [match.slug, ...arr]);
          }
        }
        const buySlug = this.route.snapshot.queryParamMap.get('buy');
        if (buySlug) this.openCourseBySlug(buySlug);
      },
      error: () => this.loading.set(false)
    });
  }

  isEnrolled(courseId: number): boolean {
    return (this.data()?.enrollments ?? []).some((e) => e.courseId === courseId);
  }

  isInterested(slug: string): boolean {
    return this.interestedSlugs().includes(slug);
  }

  courseFee(slug: string, publishedFee: number): number {
    return publishedFee > 0 ? publishedFee : (COURSE_TUITION_MAP[slug]?.fullFee ?? 21999);
  }

  courseEmi(slug: string, publishedFee: number): number {
    const fee = this.courseFee(slug, publishedFee);
    const months = COURSE_TUITION_MAP[slug]?.emiMonths ?? 4;
    return Math.round(fee / months);
  }

  fullDiscountedFee(): number {
    const c = this.checkoutCourse();
    return c ? Math.round(this.courseFee(c.slug, c.publishedFee) * 0.9) : 0;
  }

  checkoutPayableNow(): number {
    const c = this.checkoutCourse();
    return !c ? 0 : (this.checkoutPlan() === 'FULL' ? this.fullDiscountedFee() : this.courseEmi(c.slug, c.publishedFee));
  }

  openCourseInterestModal(course: CourseSummary): void {
    this.interestNote = '';
    this.selectedCourseModal.set(course);
  }

  openCourseBySlug(slug: string): void {
    const found = this.catalogCourses().find((c) => c.slug === slug);
    if (found) this.openCourseInterestModal(found);
  }

  switchModalToBuy(course: CourseSummary): void {
    this.selectedCourseModal.set(null);
    this.openPurchaseDrawer(course);
  }

  saveInterest(course: CourseSummary, closeModalAfter = false): void {
    this.savingInterestSlug.set(course.slug);
    this.portalApi
      .saveCourseInterest({
        courseId: course.id,
        courseSlug: course.slug,
        courseTitle: course.title,
        preferredMode: this.checkoutMode(),
        note: this.interestNote.trim() || undefined
      })
      .subscribe({
        next: (res) => {
          this.savingInterestSlug.set(null);
          if (!this.interestedSlugs().includes(course.slug)) {
            this.interestedSlugs.update((list) => [course.slug, ...list]);
            localStorage.setItem(this.storageKey('interests'), JSON.stringify(this.interestedSlugs()));
          }
          this.data.update((curr) => (curr ? { ...curr, profile: { ...curr.profile, ...res.profile } } : curr));
          this.bannerMessage.set(res.message);
          if (closeModalAfter) this.selectedCourseModal.set(null);
        },
        error: () => {
          this.savingInterestSlug.set(null);
          if (!this.interestedSlugs().includes(course.slug)) {
            this.interestedSlugs.update((list) => [course.slug, ...list]);
            localStorage.setItem(this.storageKey('interests'), JSON.stringify(this.interestedSlugs()));
          }
          this.bannerMessage.set(`Saved "${course.title}" to your interested courses!`);
          if (closeModalAfter) this.selectedCourseModal.set(null);
        }
      });
  }

  openPurchaseDrawer(course: CourseSummary): void {
    this.checkoutCourse.set(course);
  }

  confirmCoursePurchase(): void {
    const course = this.checkoutCourse();
    if (!course) return;
    this.enroll(course.id);
    this.checkoutCourse.set(null);
  }

  toggleStudyGoal(id: number): void {
    this.studyGoals.update((list) => list.map((g) => (g.id === id ? { ...g, done: !g.done } : g)));
    localStorage.setItem(this.storageKey('goals'), JSON.stringify(this.studyGoals()));
  }

  addStudyGoal(): void {
    const text = this.newGoalText.trim();
    if (!text) return;
    this.studyGoals.update((list) => [...list, { id: Date.now(), text, done: false }]);
    localStorage.setItem(this.storageKey('goals'), JSON.stringify(this.studyGoals()));
    this.newGoalText = '';
  }

  startPaper(paper: AptitudePaper): void {
    this.activePaper.set(paper);
    this.activeQuestionIndex.set(0);
    this.selectedAnswers.set({});
    this.paperSubmitted.set(false);
    this.secondsLeft.set(paper.durationMinutes * 60);
    this.stopTimer();
    this.timerHandle = setInterval(() => {
      const next = this.secondsLeft() - 1;
      if (next <= 0) {
        this.secondsLeft.set(0);
        this.submitPaper();
      } else {
        this.secondsLeft.set(next);
      }
    }, 1000);
  }

  exitPaper(): void {
    this.stopTimer();
    this.activePaper.set(null);
  }

  formattedTimer(): string {
    const s = this.secondsLeft();
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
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
    this.stopTimer();
    this.paperSubmitted.set(true);
    const score = this.lastResultScore();
    this.paperScores.update((m) => ({ ...m, [paper.id]: Math.max(m[paper.id] ?? 0, score) }));
  }

  private stopTimer(): void {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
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
      this.bannerMessage.set('Please paste a GitHub or Power BI link before submitting.');
      return;
    }
    this.capstones.update((list) =>
      list.map((c) => (c.id === id ? { ...c, status: 'COMPLETED', submissionUrl: url, mentorFeedback: 'Link submitted for review!' } : c))
    );
    this.bannerMessage.set('Capstone link submitted!');
  }

  submitSupportTicket(): void {
    const subject = this.supportSubject.trim();
    if (!subject) return;
    this.supportTickets.update((list) => [
      { id: Date.now(), type: this.supportType, subject, preferredSlot: this.supportSlot, status: 'IN_REVIEW', createdAt: 'Just now' },
      ...list
    ]);
    this.supportSubject = '';
    this.bannerMessage.set('Counselling / doubt slot logged! Our Noida team will confirm shortly.');
  }

  enroll(courseId: number): void {
    this.busyId.set(courseId);
    this.portalApi.enrollInCourse(courseId).subscribe({
      next: (created) => {
        this.busyId.set(null);
        this.bannerMessage.set('Course unlocked & enrolled: ' + created.courseTitle + '!');
        if (this.auth.isDemoStudent()) {
          this.data.update((curr) =>
            curr ? { ...curr, stats: { ...curr.stats, enrolledCoursesCount: curr.stats.enrolledCoursesCount + 1 }, enrollments: [created, ...curr.enrollments] } : curr
          );
        } else {
          this.loadDashboard();
        }
        this.tab.set('LEARNING');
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
            curr ? { ...curr, stats: { ...curr.stats, jobApplicationsCount: curr.stats.jobApplicationsCount + 1 }, placementDrives: curr.placementDrives.map((j) => (j.jobId === jobId ? updated : j)) } : curr
          );
        } else {
          this.loadDashboard();
        }
      },
      error: () => this.busyId.set(null)
    });
  }
}
