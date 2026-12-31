import { StudentDashboardData } from '../../shared/models/auth.models';

export interface StudentRecordingItem {
  id: number;
  module: 'Excel' | 'SQL' | 'Power BI' | 'Python & AI' | 'Placement Prep';
  title: string;
  mentor: string;
  duration: string;
  recordedOn: string;
  notesTitle: string;
  watched: boolean;
}

export interface StudentCapstoneItem {
  id: number;
  title: string;
  tools: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
  submissionUrl: string;
  mentorFeedback: string;
}

export interface StudentSupportTicket {
  id: number;
  type: 'BACKUP_CLASS' | 'MENTOR_DOUBT' | 'PLACEMENT_PREP';
  subject: string;
  preferredSlot: string;
  status: 'SCHEDULED' | 'IN_REVIEW';
  createdAt: string;
}

export interface AptitudeQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AptitudePaper {
  id: number;
  title: string;
  category: 'Quant & Logic' | 'SQL & Analytics' | 'Verbal & HR' | 'Finance & ERP';
  durationMinutes: number;
  difficulty: 'Beginner' | 'Placement Level' | 'Interview Drill' | 'Consultant Track';
  companyTag: string;
  questions: AptitudeQuestion[];
}

export interface CoachingPractice {
  step: string;
  icon: string;
  title: string;
  badge: string;
  description: string;
  highlight: string;
}

export const COURSE_TUITION_MAP: Record<string, { fullFee: number; emiPerMonth: number; emiMonths: number }> = {
  'data-analytics': { fullFee: 24999, emiPerMonth: 6250, emiMonths: 4 },
  'data-science': { fullFee: 34999, emiPerMonth: 5833, emiMonths: 6 },
  'business-analytics': { fullFee: 19999, emiPerMonth: 6666, emiMonths: 3 },
  'digital-marketing': { fullFee: 22999, emiPerMonth: 5750, emiMonths: 4 },
  'sap-fico': { fullFee: 27999, emiPerMonth: 7000, emiMonths: 4 },
  'tally-gst': { fullFee: 12999, emiPerMonth: 4333, emiMonths: 3 }
};

export const DEMO_STUDENT_DASHBOARD: StudentDashboardData = {
  profile: {
    userId: 0,
    phone: '+91 98765 43210',
    onboardingCompleted: true,
    fullName: 'Aarav Sharma (Demo Learner)',
    email: 'demo.student@skillcureacademy.com',
    city: 'Noida, Uttar Pradesh',
    whatsappConsent: true,
    collegeName: 'CCS University / Delhi NCR',
    degree: 'B.Tech / Graduate',
    graduationYear: 2025,
    currentStatus: 'FRESHER',
    experienceYears: 0,
    currentCompany: null,
    interestedCourseId: 1,
    interestedCourseTitle: 'Data Analytics (with Gen AI)',
    careerTrack: 'Data Analyst · BI & SQL Track',
    resumeUrl: 'https://skillcureacademy.com/assets/demo-resume.pdf',
    resumeFileName: 'Aarav_Sharma_Data_Analyst_Resume.pdf'
  },
  stats: {
    enrolledCoursesCount: 1,
    averageProgressPercent: 68,
    averageAttendancePercent: 88,
    jobApplicationsCount: 1,
    profileCompletionPercent: 95
  },
  enrollments: [
    {
      id: 101,
      courseId: 1,
      courseTitle: 'Data Analytics (with Gen AI)',
      courseSlug: 'data-analytics',
      categoryName: 'Data & AI',
      deliveryMode: 'Online & Offline (Noida)',
      duration: '4 Months',
      batchId: 1,
      batchCode: 'DA-JAN-2027',
      batchName: 'Data Analytics Morning & Hybrid Cohort',
      scheduleText: 'Mon–Fri · 10:00 AM IST | 80 Classes',
      trainerName: 'Akhilendra Chouhan',
      enrollmentStatus: 'ACTIVE',
      progressPercent: 68,
      attendancePercent: 88,
      enrolledAt: '2026-12-01'
    }
  ],
  recommendedCourses: [
    {
      id: 2,
      title: 'Advance Data Science',
      slug: 'data-science',
      shortDescription: '120 Classes | 240 Hours covering Python, Statistics, Machine Learning, Deep Learning & Gen AI.',
      duration: '6 Months',
      deliveryMode: 'Online & Offline (Noida)',
      level: 'Intermediate to Job-Ready',
      publishedFee: 34999,
      popular: true,
      categoryName: 'Data & AI',
      categorySlug: 'data-ai'
    },
    {
      id: 3,
      title: 'Business Analytics',
      slug: 'business-analytics',
      shortDescription: 'Advanced Excel with VBA/Macros, Power BI DAX modeling, and SQL Server analytics.',
      duration: '3 Months',
      deliveryMode: 'Online & Offline (Noida)',
      level: 'Beginner to Intermediate',
      publishedFee: 19999,
      popular: true,
      categoryName: 'Data & AI',
      categorySlug: 'data-ai'
    },
    {
      id: 6,
      title: 'AI + Digital Marketing',
      slug: 'digital-marketing',
      shortDescription: '80 Classes | 400+ AI & Growth Tools across SEO, Google PPC, Meta Ads & Analytics.',
      duration: '4 Months',
      deliveryMode: 'Online & Offline (Noida)',
      level: 'Beginner to Job-Ready',
      publishedFee: 22999,
      popular: true,
      categoryName: 'Digital & Creative',
      categorySlug: 'digital-creative'
    },
    {
      id: 9,
      title: "SAP's S/4HANA FICO (ERP FICO)",
      slug: 'sap-fico',
      shortDescription: 'Diploma in SAP ERP FICO: GL, AP/AR, Asset Accounting, Controlling & Financial Reporting.',
      duration: '3.5 Months',
      deliveryMode: 'Online & Offline (Noida)',
      level: 'Intermediate',
      publishedFee: 27999,
      popular: true,
      categoryName: 'SAP & Accounting',
      categorySlug: 'sap-accounting'
    }
  ],
  upcomingBatches: [
    {
      id: 1,
      batchCode: 'DA-JAN-2027',
      batchName: 'Data Analytics (Gen AI) Backup & Revision Batch',
      courseTitle: 'Data Analytics (with Gen AI)',
      startDate: '2027-01-05',
      scheduleText: 'Mon–Fri · 10:00 AM & 7:00 PM IST',
      deliveryMode: 'Online & Offline',
      centreName: 'Sector 2, Noida (Below Sec 15 Metro)',
      seatsRemaining: 18,
      trainerName: 'Akhilendra Chouhan'
    },
    {
      id: 2,
      batchCode: 'DS-JAN-2027',
      batchName: 'Advance Data Science Cohort',
      courseTitle: 'Advance Data Science',
      startDate: '2027-01-08',
      scheduleText: 'Weekend & Evening Hybrid',
      deliveryMode: 'Online & Offline',
      centreName: 'Sector 2, Noida (Below Sec 15 Metro)',
      seatsRemaining: 12,
      trainerName: 'Rohan Kulkarni'
    }
  ],
  placementDrives: [
    {
      jobId: 1,
      companyName: 'Noida Analytics Partner Pool',
      companyIndustry: 'Data & Business Intelligence',
      roleTitle: 'Junior Data Analyst / MIS Executive',
      location: 'Noida / Delhi NCR',
      ctcRange: '₹4.5 – 6.5 LPA',
      eligibility: 'Excel, SQL & Power BI capstones + Mock Round 1',
      driveDate: '2027-01-12',
      applied: true,
      applicationStatus: 'SHORTLISTED',
      appliedAt: '2026-12-20'
    },
    {
      jobId: 2,
      companyName: 'NCR FinTech & Growth Partner',
      companyIndustry: 'FinTech Analytics',
      roleTitle: 'BI & SQL Reporting Analyst',
      location: 'Noida / Gurugram (Hybrid)',
      ctcRange: '₹5.5 – 8.0 LPA',
      eligibility: 'Power BI DAX + SQL Window Functions Assessment',
      driveDate: '2027-01-18',
      applied: false,
      applicationStatus: null,
      appliedAt: null
    },
    {
      jobId: 3,
      companyName: 'Enterprise Consulting Pool',
      companyIndustry: 'IT & Advisory',
      roleTitle: 'Associate Analytics Consultant',
      location: 'Noida / Pan-India',
      ctcRange: '₹6.0 – 10.5 LPA',
      eligibility: '15+ Capstones + Technical Presentation Clearance',
      driveDate: '2027-01-24',
      applied: false,
      applicationStatus: null,
      appliedAt: null
    }
  ]
};

export const DEMO_RECORDINGS: StudentRecordingItem[] = [
  {
    id: 1,
    module: 'Excel',
    title: 'Dynamic Arrays, Power Query ETL & Sales KPI Dashboarding',
    mentor: 'Akhilendra Chouhan',
    duration: '1h 48m',
    recordedOn: '14 Dec 2026',
    notesTitle: 'Power Query M-Code Cheat Sheet + Practice Workbook',
    watched: true
  },
  {
    id: 2,
    module: 'SQL',
    title: 'SQL Joins, CTEs & Window Functions for Interview Drills',
    mentor: 'Akhilendra Chouhan',
    duration: '2h 05m',
    recordedOn: '17 Dec 2026',
    notesTitle: '50 SQL Interview Queries Pack (PostgreSQL / MySQL)',
    watched: true
  },
  {
    id: 3,
    module: 'Power BI',
    title: 'Star Schema Data Modeling & Time-Intelligence DAX Measures',
    mentor: 'Akhilendra Chouhan',
    duration: '1h 54m',
    recordedOn: '20 Dec 2026',
    notesTitle: 'DAX Formulas Handbook & PBIX Starter Dataset',
    watched: false
  },
  {
    id: 4,
    module: 'Python & AI',
    title: 'Pandas Data Cleaning & Gen AI Copilot Workflows for Analysts',
    mentor: 'Rohan Kulkarni',
    duration: '1h 42m',
    recordedOn: '22 Dec 2026',
    notesTitle: 'Jupyter Notebook + AI Prompt Pack for EDA',
    watched: false
  },
  {
    id: 5,
    module: 'Placement Prep',
    title: 'ATS Resume Structuring & Live Capstone Presentation Clinic',
    mentor: 'Richa Singh',
    duration: '1h 15m',
    recordedOn: '23 Dec 2026',
    notesTitle: 'Analyst ATS Resume Template & HR Scorecard Checklist',
    watched: false
  }
];

export const DEMO_CAPSTONES: StudentCapstoneItem[] = [
  {
    id: 1,
    title: 'Retail Revenue & Cohort Retention Dashboard (Excel + Power Query)',
    tools: 'Advanced Excel, Power Query, Pivot Modeling',
    status: 'COMPLETED',
    submissionUrl: 'https://github.com/demo-learner/retail-kpi-excel',
    mentorFeedback: 'Clean KPI decomposition and dynamic slicer controls — approved for portfolio.'
  },
  {
    id: 2,
    title: 'E-Commerce Funnel & Order Cohort SQL Audit',
    tools: 'SQL CTEs, Window Functions, Cohort Queries',
    status: 'COMPLETED',
    submissionUrl: 'https://github.com/demo-learner/sql-funnel-audit',
    mentorFeedback: 'Strong query optimization using indexed joins and clean funnel metrics.'
  },
  {
    id: 3,
    title: 'Executive SaaS & Churn Power BI Dashboard (DAX)',
    tools: 'Power BI, DAX Time Intelligence, Row-Level Security',
    status: 'IN_PROGRESS',
    submissionUrl: '',
    mentorFeedback: 'Add YoY ARR bridge chart before Friday presentation review.'
  },
  {
    id: 4,
    title: 'Automated EDA & Insights Reporter (Python + Gen AI)',
    tools: 'Python, Pandas, Gen AI Prompt Pipelines',
    status: 'PENDING',
    submissionUrl: '',
    mentorFeedback: 'Unlocks after Module 4 Python lab completion.'
  }
];

export const DEMO_SUPPORT_TICKETS: StudentSupportTicket[] = [
  {
    id: 1,
    type: 'BACKUP_CLASS',
    subject: 'Repeat live backup session for SQL Window Functions',
    preferredSlot: 'Saturday 11:00 AM (Noida Sector 2 / Zoom)',
    status: 'SCHEDULED',
    createdAt: 'Today'
  }
];

export const DEMO_APTITUDE_PAPERS: AptitudePaper[] = [
  {
    id: 1,
    title: 'Quantitative & Logical Reasoning (Campus Placement Paper)',
    category: 'Quant & Logic',
    durationMinutes: 15,
    difficulty: 'Placement Level',
    companyTag: 'TCS / Infosys / Accenture Pattern',
    questions: [
      {
        id: 1,
        question: 'A batch of 40 analysts has an average salary of ₹6.0 LPA. If a senior lead with ₹14.2 LPA joins the team, what is the new average salary?',
        options: ['₹6.15 LPA', '₹6.20 LPA', '₹6.25 LPA', '₹6.40 LPA'],
        correctIndex: 1,
        explanation: 'Total = (40 × 6.0) + 14.2 = 254.2. New average = 254.2 / 41 = ₹6.20 LPA.'
      },
      {
        id: 2,
        question: 'Revenue grows 20% in Q1 and then drops 10% in Q2. What is the net percentage change over the two quarters?',
        options: ['+10%', '+8%', '+12%', '+6%'],
        correctIndex: 1,
        explanation: '100 → 120 (+20%) → 108 (−10% of 120), giving a net +8% gain.'
      },
      {
        id: 3,
        question: 'Find the next number in the series: 7, 13, 25, 49, 97, ?',
        options: ['191', '193', '195', '189'],
        correctIndex: 1,
        explanation: 'Each step follows (×2 − 1): 97 × 2 − 1 = 193.'
      },
      {
        id: 4,
        question: 'If 12 trainees finish a data cleaning sprint in 9 days, how many days will 18 trainees take at the same pace?',
        options: ['5 days', '6 days', '7 days', '8 days'],
        correctIndex: 1,
        explanation: 'Total work = 12 × 9 = 108 trainee-days. 108 / 18 = 6 days.'
      },
      {
        id: 5,
        question: 'In a cohort of 60 learners, 38 know SQL and 32 know Power BI. If 15 know both, how many know neither?',
        options: ['5', '8', '10', '12'],
        correctIndex: 0,
        explanation: 'Either SQL or Power BI = 38 + 32 − 15 = 55. Neither = 60 − 55 = 5.'
      }
    ]
  },
  {
    id: 2,
    title: 'SQL, Excel & Power BI Technical Aptitude Paper',
    category: 'SQL & Analytics',
    durationMinutes: 15,
    difficulty: 'Interview Drill',
    companyTag: 'Deloitte / Capgemini / Analytics Drives',
    questions: [
      {
        id: 1,
        question: 'Which SQL clause filters groups after an aggregation (like SUM or COUNT)?',
        options: ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'],
        correctIndex: 2,
        explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups.'
      },
      {
        id: 2,
        question: 'Which window function assigns consecutive ranks without gaps when ties occur?',
        options: ['RANK()', 'ROW_NUMBER()', 'DENSE_RANK()', 'NTILE()'],
        correctIndex: 2,
        explanation: 'DENSE_RANK() keeps ranking numbers consecutive even when duplicate values share a rank.'
      },
      {
        id: 3,
        question: 'In Power BI DAX, which function modifies filter context inside a measure calculation?',
        options: ['RELATED()', 'CALCULATE()', 'SUMX()', 'LOOKUPVALUE()'],
        correctIndex: 1,
        explanation: 'CALCULATE() evaluates an expression under modified or overridden filter context.'
      },
      {
        id: 4,
        question: 'Why does Power Query beat manual VLOOKUP loops for recurring monthly CSV reports?',
        options: [
          'It creates repeatable automated ETL steps on refresh',
          'It only works with 100 rows',
          'It disables Pivot Tables',
          'It removes column headers automatically'
        ],
        correctIndex: 0,
        explanation: 'Power Query records repeatable transformation steps so refreshing new files takes one click.'
      }
    ]
  },
  {
    id: 3,
    title: 'Verbal Ability & HR Readiness Screening Paper',
    category: 'Verbal & HR',
    durationMinutes: 10,
    difficulty: 'Beginner',
    companyTag: 'HR & Communication Screening',
    questions: [
      {
        id: 1,
        question: 'Choose the strongest STAR-format project bullet for an analyst resume:',
        options: [
          'Worked on Excel and SQL dashboards.',
          'Built an automated Power BI churn dashboard tracking 12 KPIs, cutting weekly reporting time by 45%.',
          'Used charts for manager.',
          'Learned SQL joins in class.'
        ],
        correctIndex: 1,
        explanation: 'Action + concrete tools + quantified business impact stands out in ATS & HR screening.'
      },
      {
        id: 2,
        question: 'Pick the sentence with correct grammar:',
        options: [
          'Neither the SQL script nor the dashboards was updated.',
          'Neither the SQL script nor the dashboards were updated.',
          'Neither the SQL script or the dashboards were updated.',
          'Neither SQL scripts nor dashboard were updated.'
        ],
        correctIndex: 1,
        explanation: 'With "neither...nor", the verb agrees with the closer subject ("dashboards" → plural "were").'
      },
      {
        id: 3,
        question: 'When asked "Tell me about a project challenge" in an HR round, the ideal structure is:',
        options: [
          'Blame the team and change topics',
          'Situation → Action taken → Measurable Result',
          'Recite definitions from a textbook',
          'Say you never faced any challenges'
        ],
        correctIndex: 1,
        explanation: 'Structured problem-solving stories prove accountability and practical readiness.'
      }
    ]
  },
  {
    id: 4,
    title: 'SAP S/4HANA, GST & Business Analytics Readiness Paper',
    category: 'Finance & ERP',
    durationMinutes: 12,
    difficulty: 'Consultant Track',
    companyTag: 'ERP, FinTech & Advisory Hiring Pool',
    questions: [
      {
        id: 1,
        question: 'In SAP S/4HANA Procurement (MM), which document converts an approved internal request into an external vendor order?',
        options: ['Goods Receipt (MIGO)', 'Purchase Order (ME21N)', 'Invoice Verification (MIRO)', 'Material Master (MM01)'],
        correctIndex: 1,
        explanation: 'A Purchase Requisition (ME51N) is converted into a formal Purchase Order (ME21N) issued to the supplier.'
      },
      {
        id: 2,
        question: 'Which SAP FI sub-ledger reconciles individual vendor payables directly into the General Ledger?',
        options: ['Asset Accounting', 'Accounts Payable (AP) Reconciliation Account', 'Cost Center Planning', 'Profitability Analysis'],
        correctIndex: 1,
        explanation: 'Vendor master records link to a G/L reconciliation account so every AP posting updates Financial Statements automatically.'
      },
      {
        id: 3,
        question: 'Under Indian GST compliance in Tally Prime, which return captures monthly/quarterly outward B2B sales invoices?',
        options: ['GSTR-1', 'GSTR-2B', 'TDS 26Q', 'Form 16'],
        correctIndex: 0,
        explanation: 'GSTR-1 reports outward supplies (sales), while GSTR-2B reflects auto-drafted ITC from supplier filings.'
      },
      {
        id: 4,
        question: 'When reconciling MIS variance between budgeted vs. actual department spend in Excel, which metric flags overspend ratio?',
        options: ['(Actual − Budget) / Budget × 100', 'Actual + Budget', 'Budget / Actual', 'SUMIF count only'],
        correctIndex: 0,
        explanation: 'Percentage variance ((Actual − Budget) / Budget × 100) standardizes comparison across departments of different sizes.'
      }
    ]
  }
];

export const COACHING_PRACTICES: CoachingPractice[] = [
  {
    step: '01',
    icon: '💻',
    title: 'Live Lab-First Classes (No Boring Slide Theory)',
    badge: 'DAILY PRACTICAL',
    description: 'Every 2-hour class in Sector 2 Noida or Live Online focuses 80% on hands-on execution across Excel, SQL, Power BI, Python, SAP GUI, or 400+ AI Marketing tools.',
    highlight: 'Guided screen-by-screen exercises'
  },
  {
    step: '02',
    icon: '📊',
    title: '15+ Real Corporate Capstone Portfolios',
    badge: 'PORTFOLIO PROOF',
    description: 'Instead of toy datasets, trainees build industry dashboards, SQL funnel audits, financial forecasts, and ad campaigns published cleanly on GitHub & LinkedIn.',
    highlight: 'Verified by 7–14 yr practitioners'
  },
  {
    step: '03',
    icon: '🎤',
    title: 'Saturday Project Presentations & Communication Labs',
    badge: 'CONFIDENCE DRILL',
    description: 'Learners present their insights live on stage in Noida & Zoom, sharpening business storytelling and answering tough follow-up questions.',
    highlight: 'Highlighted in 164+ Google Reviews'
  },
  {
    step: '04',
    icon: '🔁',
    title: '1-Year Unlimited Backup & Doubt Clearing',
    badge: 'FLEXIBLE ACCESS',
    description: 'Missed a lecture due to college exams or office shifts? Watch HD recordings anytime or attend unlimited live repeat backup sessions for 1 full year.',
    highlight: 'Online ↔ Noida batch flexibility'
  },
  {
    step: '05',
    icon: '📝',
    title: 'Weekly Aptitude Papers & Mock Interview Panels',
    badge: 'INTERVIEW READY',
    description: 'Timed Quant, SQL & Verbal aptitude drills paired with structured technical and HR mock interviews with detailed mentor scorecards.',
    highlight: 'ATS Resume + LinkedIn Clinic included'
  },
  {
    step: '06',
    icon: '🎯',
    title: '45–60+ Monthly Partner Hiring Drives',
    badge: 'PLACEMENT DESK',
    description: 'Shortlisted profiles gain direct access to NCR & pan-India partner drives across analytics, data science, digital marketing, SAP ERP, and cloud roles.',
    highlight: '1,200+ Alumni Placed · ₹12 LPA Top'
  }
];
