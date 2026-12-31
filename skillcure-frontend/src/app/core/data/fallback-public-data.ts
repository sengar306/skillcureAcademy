import {
  CourseCategory,
  CourseDetail,
  CourseSummary,
  FaqItem,
  PlacementHighlights,
  PublicBatch,
  TrainerProfile
} from '../../shared/models/public.models';

export const FALLBACK_CATEGORIES: CourseCategory[] = [
  { id: 1, name: 'Data & AI', slug: 'data-ai', description: 'Data Analytics with Gen AI, Advance Data Science, Business Analytics, Financial Analytics, and Machine Learning.' },
  { id: 2, name: 'Digital & Creative', slug: 'digital-creative', description: 'AI + Digital Marketing, Graphic Designing, and Video Editing with hands-on tool mastery.' },
  { id: 3, name: 'SAP & Accounting', slug: 'sap-accounting', description: 'SAP S/4HANA FICO, SAP S/4HANA MM, and Tally + GST with live accounting projects.' },
  { id: 4, name: 'Cloud Engineering', slug: 'cloud-engineering', description: 'AWS Cloud infrastructure, deployment, and practical cloud engineering.' },
  { id: 5, name: 'Career & Communication', slug: 'career-communication', description: 'English Spoken and Personality Development for interview and workplace confidence.' }
];

export const FALLBACK_TRAINERS: TrainerProfile[] = [
  {
    id: 1,
    fullName: 'Richa Singh',
    headline: 'Founder & Career Strategy Lead',
    bio: 'Leads SkillCure Academy’s job-oriented training mission in Noida, guiding graduates and working professionals from foundational skills to placement readiness.',
    experienceYears: 10,
    specialization: 'Career Mentoring, Curriculum Quality & Placement Readiness'
  },
  {
    id: 2,
    fullName: 'Akhilendra Chouhan',
    headline: 'Lead Industry Mentor (7–14 Yrs Exp. Faculty)',
    bio: 'Industry practitioner mentoring learners on live datasets, real business case studies, capstone presentations, and mock technical interviews.',
    experienceYears: 12,
    specialization: 'Data Analytics, Data Science, SQL, Power BI & Python'
  },
  {
    id: 3,
    fullName: 'SkillCure ERP & Finance Faculty',
    headline: 'SAP S/4HANA FICO, MM & Tally + GST Mentors',
    bio: 'Practising ERP functional consultants and accounting specialists delivering S/4HANA FICO, MM, and GST compliance workflows.',
    experienceYears: 11,
    specialization: 'SAP S/4HANA FICO, SAP MM, Tally Prime & GST'
  },
  {
    id: 4,
    fullName: 'SkillCure Digital & Design Mentors',
    headline: 'AI Digital Marketing, Graphic Design & Video Specialists',
    bio: 'Growth marketers and creative leads training students across 400+ marketing tools, Google/Meta Ads, Photoshop, Illustrator, InDesign, and Premiere.',
    experienceYears: 9,
    specialization: 'SEO, PPC, Meta Ads, AI Tools, Adobe Creative Suite'
  }
];

export const FALLBACK_COURSES: CourseSummary[] = [
  {
    id: 1,
    title: 'Data Analytics (with Gen AI)',
    slug: 'data-analytics',
    shortDescription: '80 Classes | 160 Hours | 15+ Industrial Projects. Master Excel, SQL, Power BI, Python, and 100+ AI tools with paid internship & 100% job assistance.',
    duration: '4 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner to Job-Ready',
    publishedFee: 0,
    popular: true,
    categoryName: 'Data & AI',
    categorySlug: 'data-ai',
    brochureUrl: '',
    techStack: ['Microsoft Excel', 'Power BI', 'Python', 'SQL', 'Gen AI Tools'],
    projectsCount: '15+',
    classesInfo: '80 Classes',
    nextBatchDate: '5th Jan, 2027',
    cardTheme: 'blue',
    ribbonText: 'PAID INTERNSHIP & 100% JOB ASSISTANCE'
  },
  {
    id: 2,
    title: 'Advance Data Science',
    slug: 'data-science',
    shortDescription: '120 Classes | 240 Hours | 30+ Modules covering Statistics, Python, SQL, Machine Learning, Deep Learning, and Gen AI with real-world case studies.',
    duration: '6 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Intermediate to Job-Ready',
    publishedFee: 0,
    popular: true,
    categoryName: 'Data & AI',
    categorySlug: 'data-ai',
    brochureUrl: '',
    techStack: ['Python', 'Statistics', 'Machine Learning', 'Deep Learning', 'SQL', 'Gen AI'],
    projectsCount: '15+',
    classesInfo: '120 Classes',
    nextBatchDate: '8th Jan, 2027',
    cardTheme: 'purple',
    ribbonText: '100% JOB ASSISTANCE · 30+ MODULES'
  },
  {
    id: 3,
    title: 'Business Analytics',
    slug: 'business-analytics',
    shortDescription: '3 Months of Live Practical Training covering Basic to Advanced Excel (with VBA/Macros), Power BI with DAX, and SQL Server E-R Modeling.',
    duration: '3 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner to Intermediate',
    publishedFee: 0,
    popular: true,
    categoryName: 'Data & AI',
    categorySlug: 'data-ai',
    brochureUrl: '',
    techStack: ['Advanced Excel', 'VBA Macros', 'Power BI & DAX', 'SQL Server'],
    projectsCount: '10+',
    classesInfo: '60+ Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'green',
    ribbonText: '100% JOB ASSISTANCE'
  },
  {
    id: 4,
    title: 'Financial Analytics',
    slug: 'financial-analytics',
    shortDescription: 'Analyze financial statements, build automated Excel & Power BI KPI models, and forecast business performance using real corporate datasets.',
    duration: '3 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner to Intermediate',
    publishedFee: 0,
    popular: false,
    categoryName: 'Data & AI',
    categorySlug: 'data-ai',
    brochureUrl: '',
    techStack: ['Excel Modeling', 'Power BI', 'Financial KPIs', 'Forecasting'],
    projectsCount: '8+',
    classesInfo: '60 Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'blue',
    ribbonText: '100% JOB ASSISTANCE'
  },
  {
    id: 5,
    title: 'Machine Learning',
    slug: 'machine-learning',
    shortDescription: 'Applied Machine Learning track covering Python, feature engineering, supervised & unsupervised models, evaluation metrics, and AI workflows.',
    duration: '4 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Intermediate',
    publishedFee: 0,
    popular: false,
    categoryName: 'Data & AI',
    categorySlug: 'data-ai',
    brochureUrl: '',
    techStack: ['Python', 'Scikit-Learn', 'Feature Engineering', 'NLP & AI'],
    projectsCount: '10+',
    classesInfo: '80 Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'purple',
    ribbonText: '100% JOB ASSISTANCE'
  },
  {
    id: 6,
    title: 'AI + Digital Marketing',
    slug: 'digital-marketing',
    shortDescription: '80 Classes | 90 Hours | 400+ Tools. Master SEO, Google Ads (PPC), Meta Ads, Social Media, Email Marketing, Affiliate Marketing, ORM, and AI tools.',
    duration: '4 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner to Job-Ready',
    publishedFee: 0,
    popular: true,
    categoryName: 'Digital & Creative',
    categorySlug: 'digital-creative',
    brochureUrl: '',
    techStack: ['SEO & ORM', 'Google Ads (PPC)', 'Meta Ads', '400+ AI & Marketing Tools'],
    projectsCount: '12+',
    classesInfo: '80 Classes',
    nextBatchDate: '12th Jan, 2027',
    cardTheme: 'purple',
    ribbonText: '100% JOB ASSISTANCE · 400+ TOOLS'
  },
  {
    id: 7,
    title: 'Graphic Designing',
    slug: 'graphic-designing',
    shortDescription: '3 Months Live Practical Training with 50+ design tools: Design Principles, Adobe Photoshop, Adobe Illustrator, Adobe InDesign, and portfolio design.',
    duration: '3 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner',
    publishedFee: 0,
    popular: false,
    categoryName: 'Digital & Creative',
    categorySlug: 'digital-creative',
    brochureUrl: '',
    techStack: ['Photoshop', 'Illustrator', 'InDesign', '50+ Design Tools'],
    projectsCount: '15+',
    classesInfo: '60 Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'green',
    ribbonText: 'PORTFOLIO & JOB ASSISTANCE'
  },
  {
    id: 8,
    title: 'Video Editing',
    slug: 'video-editing',
    shortDescription: 'Hands-on training in commercial video editing, motion graphics, color grading, and social media storytelling for brands and creators.',
    duration: '3 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner',
    publishedFee: 0,
    popular: false,
    categoryName: 'Digital & Creative',
    categorySlug: 'digital-creative',
    brochureUrl: '',
    techStack: ['Premiere Pro', 'After Effects', 'Color Grading', 'Reels & Motion'],
    projectsCount: '10+',
    classesInfo: '60 Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'purple',
    ribbonText: 'SHOWREEL & JOB ASSISTANCE'
  },
  {
    id: 9,
    title: "SAP's S/4HANA FICO (ERP FICO)",
    slug: 'sap-fico',
    shortDescription: 'Diploma in SAP ERP FICO: Enterprise Structure, General Ledger, Accounts Payable, Accounts Receivable, Asset Accounting, Controlling & Financial Reporting.',
    duration: '3.5 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Intermediate',
    publishedFee: 0,
    popular: true,
    categoryName: 'SAP & Accounting',
    categorySlug: 'sap-accounting',
    brochureUrl: '',
    techStack: ['SAP GUI & FI', 'AP & AR', 'Asset Accounting', 'Controlling (CO)'],
    projectsCount: '10+',
    classesInfo: '70+ Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'blue',
    ribbonText: '100% JOB ASSISTANCE · REAL PROJECTS'
  },
  {
    id: 10,
    title: "SAP's S/4HANA MM (ERP MM)",
    slug: 'sap-mm',
    shortDescription: '3 to 4 Months ERP S/4HANA MM program covering MM/FI/SD/WM structure, Material & Vendor Master, Procurement Cycle, Inventory & Invoice Verification.',
    duration: '3–4 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Intermediate',
    publishedFee: 0,
    popular: false,
    categoryName: 'SAP & Accounting',
    categorySlug: 'sap-accounting',
    brochureUrl: '',
    techStack: ['S/4HANA MM', 'Procurement Cycle', 'Inventory Mgmt', 'Invoice Verification'],
    projectsCount: '10+',
    classesInfo: '70+ Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'green',
    ribbonText: '100% JOB ASSISTANCE'
  },
  {
    id: 11,
    title: 'Tally + GST',
    slug: 'tally-gst',
    shortDescription: '70+ modules covering Accounting Basics, Taxation, GST, Payroll, Tally ERP, MIS Reporting, Advanced Excel & AI tools, plus paid internship support.',
    duration: '2–3 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner',
    publishedFee: 0,
    popular: true,
    categoryName: 'SAP & Accounting',
    categorySlug: 'sap-accounting',
    brochureUrl: '',
    techStack: ['Tally ERP / Prime', 'GST & Taxation', 'Payroll & MIS', 'Advanced Excel'],
    projectsCount: '10+',
    classesInfo: '70+ Modules',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'green',
    ribbonText: 'PAID INTERNSHIP & JOB ASSISTANCE'
  },
  {
    id: 12,
    title: 'AWS Cloud Course',
    slug: 'aws',
    shortDescription: 'Practical AWS training covering core cloud architecture, EC2, VPC, S3, IAM, RDS, and deployment best practices.',
    duration: '3.5 Months',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'Beginner to Intermediate',
    publishedFee: 0,
    popular: false,
    categoryName: 'Cloud Engineering',
    categorySlug: 'cloud-engineering',
    brochureUrl: '',
    techStack: ['AWS VPC & IAM', 'EC2 & S3', 'RDS & Lambda', 'Cloud Architecture'],
    projectsCount: '8+',
    classesInfo: '70 Classes',
    nextBatchDate: 'Monthly Cohort',
    cardTheme: 'blue',
    ribbonText: '100% JOB ASSISTANCE'
  },
  {
    id: 13,
    title: 'English Spoken & Personality Development',
    slug: 'english-spoken-personality-development',
    shortDescription: 'Build spoken English fluency, presentation confidence, body language, and HR/mock interview readiness for corporate placements.',
    duration: '6–8 Weeks',
    deliveryMode: 'Online & Offline (Noida)',
    level: 'All Levels',
    publishedFee: 0,
    popular: false,
    categoryName: 'Career & Communication',
    categorySlug: 'career-communication',
    brochureUrl: '',
    techStack: ['Spoken Fluency', 'Presentations', 'Body Language', 'Mock HR Panels'],
    projectsCount: '10+',
    classesInfo: '40+ Sessions',
    nextBatchDate: 'Weekly Intake',
    cardTheme: 'purple',
    ribbonText: 'INTERVIEW READINESS TRACK'
  }
];

export const FALLBACK_BATCHES: PublicBatch[] = [
  {
    id: 1,
    batchCode: 'DA-JAN-2027',
    batchName: 'Data Analytics Course (80 Classes | 160 Hours)',
    courseId: 1,
    courseTitle: 'Data Analytics (with Gen AI)',
    courseSlug: 'data-analytics',
    startDate: '2027-01-05',
    endDate: '2027-05-05',
    scheduleText: '80 Classes | 160 Hours | 4 Months',
    timezone: 'Asia/Kolkata',
    deliveryMode: 'Online & Offline',
    centreName: 'Sector 2, Noida (Below Sec 15 Metro)',
    capacity: 30,
    seatsRemaining: 18,
    status: 'UPCOMING',
    trainerName: 'Akhilendra Chouhan'
  },
  {
    id: 2,
    batchCode: 'DS-JAN-2027',
    batchName: 'Data Science Course (120 Classes | 240 Hours)',
    courseId: 2,
    courseTitle: 'Advance Data Science',
    courseSlug: 'data-science',
    startDate: '2027-01-08',
    endDate: '2027-07-08',
    scheduleText: '120 Classes | 240 Hours | 6 Months',
    timezone: 'Asia/Kolkata',
    deliveryMode: 'Online & Offline',
    centreName: 'Sector 2, Noida (Below Sec 15 Metro)',
    capacity: 25,
    seatsRemaining: 12,
    status: 'UPCOMING',
    trainerName: 'Akhilendra Chouhan'
  },
  {
    id: 3,
    batchCode: 'DM-JAN-2027',
    batchName: 'Digital Marketing Course (80 Classes | 90 Hours)',
    courseId: 6,
    courseTitle: 'AI + Digital Marketing',
    courseSlug: 'digital-marketing',
    startDate: '2027-01-12',
    endDate: '2027-05-12',
    scheduleText: '80 Classes | 90 Hours | 4 Months',
    timezone: 'Asia/Kolkata',
    deliveryMode: 'Online & Offline',
    centreName: 'Sector 2, Noida / Live Online',
    capacity: 25,
    seatsRemaining: 9,
    status: 'UPCOMING',
    trainerName: 'SkillCure Digital & Design Mentors'
  }
];

export const FALLBACK_FAQS: FaqItem[] = [
  {
    id: 1,
    category: 'GENERAL',
    question: 'What is SkillCure Academy?',
    answer: 'SkillCure Academy is a Govt. of India registered IT training institute in Noida (Sector 2, below Sector 15 Metro Station). It teaches job-relevant courses such as Data Science, Data Analytics, AI with Digital Marketing, SAP ERP FICO & MM, Tally + GST, and Graphic Design, and supports students through to hiring drives.'
  },
  {
    id: 2,
    category: 'PLACEMENTS',
    question: 'Does SkillCure Academy provide placement assistance and mock interviews?',
    answer: 'Yes. Every enrolled student receives 100% job assistance including resume building, project presentation sessions, regular mock interviews, 1 year of post-course support, and access to 45–60+ hiring drives every month.'
  },
  {
    id: 3,
    category: 'LEARNING_MODE',
    question: 'What if I miss a class or have a busy schedule?',
    answer: 'SkillCure Academy provides live and recorded sessions in both online and offline modes, along with 1-year course access and unlimited backup classes so students and working professionals never fall behind.'
  },
  {
    id: 4,
    category: 'LOCATION',
    question: 'Where is SkillCure Academy located in Noida?',
    answer: 'Our campus is located at A-78, Below Noida Sector 15 Metro Station, A Block, Sector 2, Noida, Uttar Pradesh 201301. You can also call or WhatsApp +91 85953 85355 for free career consultancy.'
  },
  {
    id: 5,
    category: 'ELIGIBILITY',
    question: 'Can non-IT or B.Com / BA / BBA graduates join Data Analytics or Digital Marketing?',
    answer: 'Yes. Over 60% of SkillCure Academy learners come from B.Com, BBA, BA, and B.Sc backgrounds. Every cohort starts from absolute fundamentals (Excel, SQL, SEO, or Tally) with step-by-step mentor handholding.'
  },
  {
    id: 6,
    category: 'FEES',
    question: 'Can I attend a free demo class and pay fees in monthly installments?',
    answer: 'Yes. You can book a free live demo class in Noida or online before enrolling, and flexible 0%-interest monthly EMI options are available across all 13 career programs.'
  }
];

export const FALLBACK_PLACEMENTS: PlacementHighlights = {
  partners: [
    { id: 1, name: 'TCS', industry: 'IT Services & Analytics', logoText: 'TCS' },
    { id: 2, name: 'Infosys', industry: 'Data & Cloud Consulting', logoText: 'INFOSYS' },
    { id: 3, name: 'Deloitte', industry: 'Advisory & SAP ERP', logoText: 'DELOITTE' },
    { id: 4, name: 'HCLTech', industry: 'Noida Tech & Engineering', logoText: 'HCLTECH' },
    { id: 5, name: 'Accenture', industry: 'Gen AI & Strategy', logoText: 'ACCENTURE' },
    { id: 6, name: 'Genpact', industry: 'Analytics & Finance Ops', logoText: 'GENPACT' },
    { id: 7, name: 'Capgemini', industry: 'SAP S/4HANA & BI', logoText: 'CAPGEMINI' },
    { id: 8, name: 'Paytm', industry: 'FinTech & Growth (Noida)', logoText: 'PAYTM' },
    { id: 9, name: 'Zomato', industry: 'Data & Performance Ops', logoText: 'ZOMATO' },
    { id: 10, name: 'Tech Mahindra', industry: 'Enterprise Cloud & Ops', logoText: 'TECH MAHINDRA' }
  ],
  hiringDrives: [
    {
      id: 1,
      companyName: 'Noida Analytics Partner Pool',
      roleTitle: 'Data Analyst / MIS Executive',
      location: 'Noida Sector 62 / Delhi NCR',
      ctcRange: '₹ 4.5 – 6.5 LPA (Up to 12 LPA)',
      eligibility: 'Excel, SQL, Power BI & Python projects + mock interview clearance',
      driveDate: '2026-12-28'
    },
    {
      id: 2,
      companyName: 'Enterprise AI Hiring Partners',
      roleTitle: 'Data Scientist / ML Associate',
      location: 'Noida / Gurugram / Hybrid',
      ctcRange: '₹ 6.0 – 12.0 LPA',
      eligibility: 'Advance Data Science 240-hr capstone & presentation review',
      driveDate: '2027-01-05'
    },
    {
      id: 3,
      companyName: 'FinTech BI & Reporting Ops',
      roleTitle: 'Junior Business Intelligence Analyst',
      location: 'Gurugram / Hybrid',
      ctcRange: '₹ 5.0 – 8.2 LPA',
      eligibility: 'Power BI DAX, SQL joins & 2 executive KPI dashboard capstones',
      driveDate: '2027-01-11'
    },
    {
      id: 4,
      companyName: 'NCR Growth & D2C Agencies',
      roleTitle: 'Digital Marketing & PPC Specialist',
      location: 'Noida / South Delhi',
      ctcRange: '₹ 3.6 – 6.0 LPA',
      eligibility: 'SEO, Google Ads, Meta Ads & AI marketing campaign portfolio',
      driveDate: '2027-01-09'
    },
    {
      id: 5,
      companyName: 'Performance & Brand Studio',
      roleTitle: 'AI Growth & Performance Marketing Lead',
      location: 'Delhi NCR / Remote',
      ctcRange: '₹ 4.8 – 7.5 LPA',
      eligibility: 'Live ROAS tracking, GA4 funnels & 400+ AI content workflows',
      driveDate: '2027-01-16'
    },
    {
      id: 6,
      companyName: 'ERP & Finance Consulting Firms',
      roleTitle: 'SAP S/4HANA FICO / MM Associate',
      location: 'Noida / Gurugram',
      ctcRange: '₹ 5.2 – 8.5 LPA',
      eligibility: 'SAP GL, AP/AR, Asset Accounting or MM P2P live configuration',
      driveDate: '2027-01-14'
    },
    {
      id: 7,
      companyName: 'NCR Manufacturing & CA Practices',
      roleTitle: 'Tally Prime, GST & Accounts Executive',
      location: 'Noida Sector 2 / Delhi NCR',
      ctcRange: '₹ 3.5 – 5.8 LPA',
      eligibility: 'GST return filing, TDS, Payroll & automated Excel MIS mastery',
      driveDate: '2027-01-19'
    },
    {
      id: 8,
      companyName: 'Cloud & Infrastructure Partners',
      roleTitle: 'Junior AWS Cloud & DevOps Associate',
      location: 'Noida / Remote',
      ctcRange: '₹ 5.5 – 9.0 LPA',
      eligibility: 'EC2, VPC, IAM, S3 & CI/CD deployment architecture labs',
      driveDate: '2027-01-24'
    }
  ],
  testimonials: [
    {
      id: 1,
      studentName: 'Shine Verma',
      courseTitle: 'Data Analytics (with Gen AI)',
      placedRole: 'Data Analyst · ₹ 6.4 LPA (Fresher to Analytics)',
      companyName: 'NCR Analytics Partner',
      quote: 'Along with Excel, SQL, Power BI and Python, I also got the opportunity to work on 15+ projects and attend mock interviews. The interview practice gave me exact clarity on what recruiters ask.',
      rating: 5
    },
    {
      id: 2,
      studentName: 'Manish Dalal',
      courseTitle: 'Data Analytics (with Gen AI)',
      placedRole: 'BI & Reporting Analyst · ₹ 7.2 LPA',
      companyName: 'FinTech Operations',
      quote: 'What stood out for me was the practical approach to learning Excel, SQL, Power BI and Python. Working on real business datasets and mentor presentations made concepts crystal clear.',
      rating: 5
    },
    {
      id: 3,
      studentName: 'Riya Verma',
      courseTitle: 'Advance Data Science',
      placedRole: 'Junior Data Scientist · ₹ 8.5 LPA',
      companyName: 'Product Analytics Team',
      quote: 'My experience at SkillCure Academy was super supportive. Trainers explain every concept patiently, and the mock interview panels helped me speak confidently about my ML capstones.',
      rating: 5
    },
    {
      id: 4,
      studentName: 'Arjun Chaudhary',
      courseTitle: 'AI + Digital Marketing',
      placedRole: 'Performance Marketer · ₹ 5.4 LPA',
      companyName: 'D2C Growth Agency',
      quote: 'Running live Meta Ads and Google PPC budgets in class—along with 400+ AI marketing workflows—helped me build a real campaign portfolio before my first interview.',
      rating: 5
    },
    {
      id: 5,
      studentName: 'Sneha Tiwari',
      courseTitle: 'SAP S/4HANA FICO',
      placedRole: 'SAP FICO Consultant · ₹ 7.8 LPA',
      companyName: 'Enterprise ERP Practice',
      quote: 'From B.Com accounts to configuring S/4HANA General Ledger, AP/AR, and Asset Accounting on real scenarios—SkillCure ERP mentors guided every step.',
      rating: 5
    },
    {
      id: 6,
      studentName: 'Karan Mehta',
      courseTitle: 'Tally + GST & Business Analytics',
      placedRole: 'Senior Accounts & MIS Lead · ₹ 5.2 LPA',
      companyName: 'NCR Manufacturing Group',
      quote: 'Practical GST return filing, TDS, Tally Prime, and automated Excel MIS dashboards helped me get promoted within 3 months of completing the cohort.',
      rating: 5
    }
  ]
};

const COURSE_MODULES_BY_SLUG: Record<string, CourseDetail['modules']> = {
  'data-analytics': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'Excel & Advanced Excel for Data Analytics (4 Weeks)',
      summary: 'Start with fundamentals, then build dynamic lookups, Power Query pipelines, Power Pivot, and interactive business dashboards.',
      durationHours: 40,
      topics: [
        'Week 1: Excel interface, shortcuts, fill series & cell referencing (Relative, Absolute & Mixed)',
        'Week 2: SUMIFS, COUNTIFS, IF/AND/OR/IFERROR, Nested functions, VLOOKUP & HLOOKUP',
        'Week 3: INDEX + MATCH, INDIRECT, OFFSET, Data Validation, Conditional Formatting & Dynamic Arrays',
        'Week 4: Charts, Pivot Tables, Power Query, Power Pivot, Scenario Analysis, Solver & Dashboard Project'
      ]
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'SQL & Relational Databases (4 Weeks)',
      summary: 'Query enterprise databases, model E-R schemas, and write complex analytical aggregations.',
      durationHours: 40,
      topics: [
        'E-R Modeling, Normalization, DDL & DML Statements in SQL Server / MySQL',
        'Joins, Subqueries, CTEs, Window Functions & Analytical Queries',
        'Real-World Business Dataset Extraction & Case Studies'
      ]
    },
    {
      id: 3,
      moduleNumber: 3,
      title: 'Power BI & DAX Storytelling (4 Weeks)',
      summary: 'Transform raw tables into executive dashboards with DAX measures and Power BI Service publishing.',
      durationHours: 40,
      topics: [
        'Power BI Desktop, Power Query Transformations & Connectivity Modes',
        'Data Analysis Expressions (DAX), Time Intelligence & KPI Scorecards',
        'Power BI Service, Report Server & End-to-End Business Dashboard'
      ]
    },
    {
      id: 4,
      moduleNumber: 4,
      title: 'Python, Gen AI Tools & Mock Interview Readiness (4 Weeks)',
      summary: 'Automate analysis with Python & 100+ Gen AI productivity tools alongside 15+ industrial projects and mock interviews.',
      durationHours: 40,
      topics: [
        'Python Data Analysis (Pandas, NumPy, Visualization)',
        'AI in Analytics with Gen AI Prompts & Automated Reporting',
        '15+ Industrial Capstone Presentations & Mock Technical/HR Interviews'
      ]
    }
  ],
  'business-analytics': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'Basic to Advanced Excel + VBA Intro',
      summary: 'Master arithmetic, logical, lookup functions, pivot tables, and VBA/macro automation basics.',
      durationHours: 40,
      topics: ['Relative/Absolute/Mixed Referencing & Shortcuts', 'VLOOKUP, HLOOKUP, INDEX + MATCH, INDIRECT, OFFSET', 'Pivot Tables, Charts & Basic Introduction to VBA and Macros']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Data Visualization & Insights Using Power BI',
      summary: 'Build interactive business scorecards using Power BI Desktop, DAX, and Power BI Service.',
      durationHours: 40,
      topics: ['Power BI Desktop & Data Transformation', 'Data Analysis Expressions (DAX) & Visual Design', 'Power BI Service, Connectivity Modes & Report Server']
    },
    {
      id: 3,
      moduleNumber: 3,
      title: 'SQL Server & Database Concepts',
      summary: 'Design relational models and query business databases using DDL and DML statements.',
      durationHours: 40,
      topics: ['Basic Database Concepts, E-R Modeling & Normalization', 'Introduction to SQL Server & SQL', 'DDL, DML & Analytical Business Queries']
    }
  ],
  'digital-marketing': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'Search Engine Optimization (SEO) & Online Reputation Management (ORM)',
      summary: 'Drive organic traffic, optimize site structure, and maintain brand authority online.',
      durationHours: 24,
      topics: ['On-Page, Off-Page & Technical SEO', 'Online Reputation Management (ORM) & Branding', 'AI Content & Keyword Research Workflows']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Pay Per Click (PPC), Google Ads & Meta Ads',
      summary: 'Run cost-effective Google Search and Meta Ads campaigns with live budget and CPL optimization.',
      durationHours: 26,
      topics: ['Google Ads Campaign Setup, Keyword Bidding & Landing Pages', 'Meta Ads Lead Generation & Cost-Per-Lead Reduction', 'AdWords Performance Metrics & ROAS Tracking']
    },
    {
      id: 3,
      moduleNumber: 3,
      title: 'Social Media, Email & Affiliate Marketing (400+ Tools)',
      summary: 'Execute full-funnel customer acquisition across social, email automation, and affiliate networks.',
      durationHours: 40,
      topics: ['Social Media Marketing (SMO) Campaigns', 'Email Marketing Strategy, Deliverability & Copywriting', 'Affiliate Marketing Networks & Commission Lead Generation']
    }
  ],
  'sap-fico': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'SAP ERP Overview & Financial Accounting (FI) Basics',
      summary: 'Navigate SAP GUI, configure enterprise structure, and manage General Ledger (G/L) postings.',
      durationHours: 36,
      topics: ['SAP Logon, GUI & Organizational Structure (Company Code, Business Area, Chart of Accounts)', 'General Ledger (G/L) Master Data & Document Types/Posting Keys', 'Posting, Displaying & Changing FI Journal Entries']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Accounts Payable (AP), Accounts Receivable (AR) & Asset Accounting (AA)',
      summary: 'Execute vendor/customer cycles, automatic payment programs, and fixed asset depreciation.',
      durationHours: 40,
      topics: ['Vendor Master, Vendor Invoices, Credit Memos & Automatic Outgoing Payments', 'Customer Master, Customer Invoices & Incoming Payments', 'Asset Master Records, Capitalization, Depreciation Run & Asset Retirement']
    },
    {
      id: 3,
      moduleNumber: 3,
      title: 'Controlling (CO) Basics & Financial Reporting',
      summary: 'Manage Cost Centers, Internal Orders, Balance Sheet, and P&L reporting.',
      durationHours: 34,
      topics: ['Cost Centers, Internal Orders & CO Transactions', 'Balance Sheet & Profit & Loss (P&L) Reports', 'End-User Activities, Best Practices & Real-Time Project Scenarios']
    }
  ],
  'sap-mm': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'SAP S/4HANA Enterprise Structure & Master Data',
      summary: 'Understand MM, FI, SD, and WM enterprise structures along with Material and Vendor master records.',
      durationHours: 40,
      topics: ['MM, FI, SD & WM Enterprise Structures', 'Material Master Record, Customization & Batch Management', 'Vendor Master, Purchase Info Record, Source List & Quota Arrangement']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Procurement Cycle, Purchase Orders & Special Procurement',
      summary: 'Execute PR, RFQ, Price Comparison, Outline Agreements, and Purchase Order scenarios.',
      durationHours: 40,
      topics: ['Purchase Requisition (PR), RFQ & Quotation Price Comparisons', 'Outline Agreements (Contracts & Scheduling Agreements)', 'Special Procurement & SAP FI Integration']
    },
    {
      id: 3,
      moduleNumber: 3,
      title: 'Inventory Management, Valuation & Invoice Verification',
      summary: 'Handle Goods Receipts, stock valuation, account determination, and invoice verification.',
      durationHours: 40,
      topics: ['Valuation & Account Determination', 'Inventory Management & Stock Transfers', 'Logistics Invoice Verification & Real-Time ERP Projects']
    }
  ],
  'tally-gst': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'Accounting Basics, Tally ERP & Financial Reporting',
      summary: 'Master practical bookkeeping, voucher entries, P&L statements, and Balance Sheets.',
      durationHours: 35,
      topics: ['Accounting Fundamentals & Tally ERP / Prime Setup', 'Ledgers, Vouchers & Financial Reporting', 'MIS Reporting & Advanced Excel for Accounting']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Taxation, GST Compliance, Payroll & AI Accounting Tools',
      summary: 'Handle GST returns, payroll calculations, automation tools, and paid internship readiness.',
      durationHours: 35,
      topics: ['GST Filing Workflows, TDS & Taxation Compliance', 'Payroll Management & Automation / AI Tools for Finance', 'Real-World Accounting Project & Paid Internship Prep']
    }
  ],
  'graphic-designing': [
    {
      id: 1,
      moduleNumber: 1,
      title: 'Design Principles & Adobe Photoshop',
      summary: 'Build visual hierarchy, color theory, typography, photo retouching, and social media creatives.',
      durationHours: 35,
      topics: ['Balance, Contrast, Alignment, Color Theory & Typography', 'Photoshop Layers, Masks, Filters & Retouching', 'Posters, Flyers & Social Media Creatives']
    },
    {
      id: 2,
      moduleNumber: 2,
      title: 'Adobe Illustrator & Adobe InDesign',
      summary: 'Create vector logos, icons, infographics, brochures, magazines, and a commercial portfolio.',
      durationHours: 45,
      topics: ['Illustrator Vector Design, Logos, Icons & Infographics', 'InDesign Grids, Brochures, Magazines & Business Cards', 'Print vs Digital Publishing & Professional Portfolio Design']
    }
  ]
};

export function buildFallbackCourseDetail(slug: string): CourseDetail | null {
  const summary = FALLBACK_COURSES.find((c) => c.slug === slug);
  if (!summary) return null;

  const trainer = FALLBACK_TRAINERS[(summary.id - 1) % FALLBACK_TRAINERS.length];
  const batches = FALLBACK_BATCHES.filter((b) => b.courseSlug === slug);
  const customModules = COURSE_MODULES_BY_SLUG[slug];

  return {
    ...summary,
    overview: `${summary.shortDescription} Delivered at SkillCure Academy Noida (Sector 2, below Sector 15 Metro Station) and Live Online with 1-year course access, unlimited backup classes, and 100% interview & placement assistance.`,
    eligibility: 'College students, fresh graduates, and working professionals looking for practical job-oriented IT or business skills.',
    certificationDetails: `SkillCure Academy Verified ${summary.title} Certificate + 1-Year Post-Course Support & Placement Assistance.`,
    learningOutcomes: [
      `Hands-on practical training on real-world projects in ${summary.title}`,
      'Mentorship from industry experts with 7–14 years of experience',
      'Regular presentations and mock technical & HR interviews',
      '1-year course access with unlimited backup classes and 45–60+ monthly hiring drives'
    ],
    projectsSummary: '15+ Real-World Datasets, Business Case Studies & Capstone Presentations (plus paid internship pathways on flagship tracks).',
    trainer,
    modules: customModules ?? [
      {
        id: 201,
        moduleNumber: 1,
        title: `Core Foundations of ${summary.title}`,
        summary: 'Industry-focused fundamentals, software setup, and practical exercises.',
        durationHours: 30,
        topics: ['Core Concepts & Tooling Setup', 'Practical Lab Walkthroughs', 'Weekly Assignment & Mentor Review']
      },
      {
        id: 202,
        moduleNumber: 2,
        title: `Applied ${summary.title} & Real-World Case Studies`,
        summary: 'Solve live business scenarios using industry-standard software and AI productivity tools.',
        durationHours: 40,
        topics: ['Live Project Execution', 'AI-Assisted Workflows', 'Presentation & Peer Feedback']
      },
      {
        id: 203,
        moduleNumber: 3,
        title: 'Capstone Portfolio & Interview Readiness',
        summary: 'Complete your capstone project and clear SkillCure mock interviews.',
        durationHours: 30,
        topics: ['Capstone Project Defense', 'ATS Resume Building', 'Mock Technical & HR Interviews']
      }
    ],
    upcomingBatches: batches.length ? batches : FALLBACK_BATCHES,
    faqs: FALLBACK_FAQS
  };
}

export interface FreeMasterclassItem {
  id: number;
  tag: string;
  title: string;
  mentor: string;
  schedule: string;
  mode: string;
  courseSlug: string;
  seatsLeft: number;
}

export const FREE_MASTERCLASSES: FreeMasterclassItem[] = [
  {
    id: 1,
    tag: 'LIVE WORKSHOP',
    title: 'Build an Automated Executive Sales Dashboard with Power BI & Gen AI',
    mentor: 'Akhilendra Chouhan (12+ Yrs Exp.)',
    schedule: 'Sat · 7:00 PM IST',
    mode: 'Live Online + Noida Campus',
    courseSlug: 'data-analytics',
    seatsLeft: 18
  },
  {
    id: 2,
    tag: 'CAREER BOOTCAMP',
    title: 'Crack Data Analyst SQL & Python Interviews in 2027 (Live Mock Q&A)',
    mentor: 'Rohan Kulkarni (Applied ML Lead)',
    schedule: 'Sun · 11:30 AM IST',
    mode: 'Live Interactive',
    courseSlug: 'data-science',
    seatsLeft: 24
  },
  {
    id: 3,
    tag: 'GROWTH CLINIC',
    title: 'Meta + Google Ads Lead Generation & 400+ AI Marketing Tools Blueprint',
    mentor: 'Ananya Deshmukh (9+ Yrs Exp.)',
    schedule: 'Sun · 5:00 PM IST',
    mode: 'Live Online + Noida Campus',
    courseSlug: 'digital-marketing',
    seatsLeft: 14
  },
  {
    id: 4,
    tag: 'ERP DEMO SESSION',
    title: 'SAP S/4HANA FICO Live Configuration & Career Roadmap for Commerce Grads',
    mentor: 'Vikramaditya Nair (Principal ERP)',
    schedule: 'Wed · 8:00 PM IST',
    mode: 'Live Online',
    courseSlug: 'sap-fico',
    seatsLeft: 12
  }
];

export interface FreeResourceItem {
  id: number;
  badge: string;
  title: string;
  description: string;
  courseSlug: string;
}

export const FREE_RESOURCES: FreeResourceItem[] = [
  {
    id: 1,
    badge: 'ROADMAP PDF',
    title: '2027 Data Analytics & Gen AI Career Roadmap',
    description: 'Week-by-week Excel, SQL, Power BI, Python & AI project checklist used by 1,200+ placed learners.',
    courseSlug: 'data-analytics'
  },
  {
    id: 2,
    badge: 'INTERVIEW PACK',
    title: 'Top 100 SQL, Power BI DAX & Case Study Questions',
    description: 'Curated from 45–60+ monthly Noida & NCR hiring drives with model answers.',
    courseSlug: 'business-analytics'
  },
  {
    id: 3,
    badge: 'PLAYBOOK',
    title: 'AI + Performance Marketing Tools & ROAS Calculator',
    description: 'Ready-to-use audit checklist for SEO, Google Ads, and Meta Lead Ads campaigns.',
    courseSlug: 'digital-marketing'
  },
  {
    id: 4,
    badge: 'ERP GUIDE',
    title: 'SAP S/4HANA FICO & Tally + GST T-Code Cheat Sheet',
    description: 'Essential FI/CO transaction codes, GST compliance workflows & interview prep.',
    courseSlug: 'sap-fico'
  }
];
