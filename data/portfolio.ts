export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface HeroBlurb {
  title: string;
  description: string;
}

export interface StatItem {
  value: number;
  suffix?: string;
  decimals?: number;
  prefix?: string;
  label: string;
  sublabel?: string;
  displayText?: string;
}

export interface JourneyItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
  type: 'internship' | 'education';
  isCurrent?: boolean;
  comingSoon?: boolean;
  certificateId?: string;
}

export type ProjectCategory = 'Game' | 'Python' | 'Data';

export interface ProjectScreenshot {
  id: string;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  featured?: boolean;
  badge?: string;
  tags?: string[];
  shortDescription: string;
  fullDescription: string;
  verifiedFeatures?: string[];
  features: string[];
  techStack: string[];
  screenshots?: ProjectScreenshot[];
  howToRun?: string;
  whatILearned?: string;
  runtimeNote?: string;
  certificateId?: string;
  certificateLabel?: string;
  presentationUrl?: string;
  presentationLabel?: string;
  presentationSlides?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  }[];
  githubUrl: string;
  demoUrl: string;
  demoVideoUrl?: string;
}

export interface SkillItem {
  name: string;
  proof?: string[];
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export type CredentialCategory =
  | 'AI & ML'
  | 'Python'
  | 'Data & Analytics'
  | 'Computer Science'
  | 'Internships'
  | 'Projects'
  | 'Participation';

export interface CredentialItem {
  id: string;
  category: CredentialCategory;
  typeLabel: string;
  title: string;
  issuer: string;
  date?: string;
  sortDate: string;
  featuredRelevant?: boolean;
  isCurrent?: boolean;
  comingSoon?: boolean;
  imageSrc: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  pdfUrl?: string;
  credentialUrl: string;
}

export interface ContactCardItem {
  id: string;
  label: string;
  value: string;
  href?: string;
  isExternal?: boolean;
}

const rawCredentialItems: CredentialItem[] = [
  // AI & ML
  {
    id: 'master-ds-ml',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Master Data Science & Machine Learning in Python',
    issuer: 'Great Learning',
    date: 'Nov 21, 2026',
    sortDate: '2026-11-21',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-master-data-science-ml.png',
    imageAlt: 'Master Data Science & Machine Learning in Python certificate from Great Learning',
    imageWidth: 1754,
    imageHeight: 1240,
    pdfUrl: '/certificates/cert-master-data-science-ml.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/ZGBZIFHD',
  },
  {
    id: 'master-ai',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Master Artificial Intelligence',
    issuer: 'Great Learning',
    date: 'Nov 13, 2026',
    sortDate: '2026-11-13',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-master-artificial-intelligence.png',
    imageAlt: 'Master Artificial Intelligence certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/cert-master-artificial-intelligence.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/DJYUNFGT',
  },
  {
    id: 'nuts-bolts-ml',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'The Nuts and Bolts of Machine Learning',
    issuer: 'Google via Coursera',
    date: 'Nov 5, 2026',
    sortDate: '2026-11-05',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-nuts-and-bolts-ml.png',
    imageAlt: 'The Nuts and Bolts of Machine Learning certificate from Google via Coursera',
    imageWidth: 1650,
    imageHeight: 1275,
    pdfUrl: '/certificates/cert-nuts-and-bolts-ml.pdf',
    credentialUrl: 'https://coursera.org/verify/1KIMMXQLA71Q',
  },
  {
    id: 'master-genai',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Master Generative AI',
    issuer: 'Great Learning',
    date: 'Nov 1, 2026',
    sortDate: '2026-11-01',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-master-generative-ai.png',
    imageAlt: 'Master Generative AI certificate from Great Learning',
    imageWidth: 1754,
    imageHeight: 1240,
    pdfUrl: '/certificates/cert-master-generative-ai.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/ZISEUEAD',
  },
  {
    id: 'ai-ml-internshala',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Artificial Intelligence & Machine Learning (Top Performer)',
    issuer: 'Internshala Trainings',
    date: 'Jan 1, 2026',
    sortDate: '2026-01-01',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-ai-ml-internshala.png',
    imageAlt: 'Artificial Intelligence & Machine Learning Top Performer certificate from Internshala Trainings',
    imageWidth: 1958,
    imageHeight: 1454,
    pdfUrl: '/certificates/cert-ai-ml-internshala.pdf',
    credentialUrl: 'https://trainings.internshala.com/verify_certificate',
  },
  {
    id: 'ai-ml-nsdc-grade-a',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Artificial Intelligence and Machine Learning Course (Grade A)',
    issuer: 'NSDC / Skill India · Scholiverse Educare',
    date: 'Jan 1, 2026',
    sortDate: '2026-01-01',
    imageSrc: '/certificates/cert-ai-ml-nsdc-grade-a.png',
    imageAlt: 'Artificial Intelligence and Machine Learning Course Grade A certificate from NSDC and Skill India',
    imageWidth: 1754,
    imageHeight: 1239,
    pdfUrl: '/certificates/cert-ai-ml-nsdc-grade-a.pdf',
    credentialUrl: '',
  },
  {
    id: 'digital-productivity-ai',
    category: 'AI & ML',
    typeLabel: 'AI & ML',
    title: 'Digital Productivity with AI',
    issuer: 'YuWaah! · UNICEF (Passport to Earning)',
    date: 'Jul 11, 2025',
    sortDate: '2025-07-11',
    imageSrc: '/certificates/cert-digital-productivity-with-ai.png',
    imageAlt: 'Digital Productivity with AI certificate from YuWaah! and UNICEF',
    imageWidth: 1286,
    imageHeight: 910,
    pdfUrl: '/certificates/cert-digital-productivity-with-ai.pdf',
    credentialUrl: '',
  },

  // Python
  {
    id: 'master-python',
    category: 'Python',
    typeLabel: 'Python',
    title: 'Master Python Programming',
    issuer: 'Great Learning',
    date: 'Nov 2, 2026',
    sortDate: '2026-11-02',
    imageSrc: '/certificates/cert-master-python-programming.png',
    imageAlt: 'Master Python Programming certificate from Great Learning',
    imageWidth: 1754,
    imageHeight: 1240,
    pdfUrl: '/certificates/cert-master-python-programming.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/XXXOCCGH',
  },
  {
    id: 'python-fundamentals',
    category: 'Python',
    typeLabel: 'Python',
    title: 'Python Fundamentals for Beginners',
    issuer: 'Great Learning',
    date: 'Oct 24, 2026',
    sortDate: '2026-10-24',
    imageSrc: '/certificates/cert-python-fundamentals-for-beginners.png',
    imageAlt: 'Python Fundamentals for Beginners certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/cert-python-fundamentals-for-beginners.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/SAXBICRS',
  },

  // Data & Analytics
  {
    id: 'master-sql-excel',
    category: 'Data & Analytics',
    typeLabel: 'Data & Analytics',
    title: 'Master Data Analytics in SQL & Excel',
    issuer: 'Microsoft · Great Learning',
    date: 'Nov 18, 2026',
    sortDate: '2026-11-18',
    featuredRelevant: true,
    imageSrc: '/certificates/cert-master-data-analytics-sql-excel.png',
    imageAlt: 'Master Data Analytics in SQL & Excel certificate from Microsoft and Great Learning',
    imageWidth: 1754,
    imageHeight: 1240,
    pdfUrl: '/certificates/cert-master-data-analytics-sql-excel.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/GBBSQNBV',
  },
  {
    id: 'master-data-analytics-excel',
    category: 'Data & Analytics',
    typeLabel: 'Data & Analytics',
    title: 'Master Data Analytics in Excel',
    issuer: 'Microsoft · Great Learning',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-master-data-analytics-excel.png',
    imageAlt: 'Master Data Analytics in Excel certificate from Microsoft and Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/cert-master-data-analytics-excel.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/FNYDDGIN',
  },

  // Computer Science
  {
    id: 'intro-os',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Introduction to Operating Systems (4-Course Specialization)',
    issuer: 'Codio via Coursera',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-intro-operating-systems.png',
    imageAlt: 'Introduction to Operating Systems specialization certificate from Codio via Coursera',
    imageWidth: 1650,
    imageHeight: 1275,
    pdfUrl: '/certificates/cert-intro-operating-systems.pdf',
    credentialUrl: 'https://coursera.org/verify/specialization/ZNAHF2BIC3JZ',
  },
  {
    id: 'os-1-virtualization',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Intro to Operating Systems 1: Virtualization',
    issuer: 'Codio via Coursera',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-os-1-virtualization.png',
    imageAlt: 'Intro to Operating Systems 1: Virtualization certificate from Codio via Coursera',
    imageWidth: 1210,
    imageHeight: 935,
    pdfUrl: '/certificates/cert-os-1-virtualization.pdf',
    credentialUrl: 'https://coursera.org/verify/P93Q8WNFR1GF',
  },
  {
    id: 'os-2-memory-management',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Intro to Operating Systems 2: Memory Management',
    issuer: 'Codio via Coursera',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-os-2-memory-management.png',
    imageAlt: 'Intro to Operating Systems 2: Memory Management certificate from Codio via Coursera',
    imageWidth: 1210,
    imageHeight: 935,
    pdfUrl: '/certificates/cert-os-2-memory-management.pdf',
    credentialUrl: 'https://coursera.org/verify/IGAGLXBGUVJK',
  },
  {
    id: 'os-3-concurrency',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Intro to Operating Systems 3: Concurrency',
    issuer: 'Codio via Coursera',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-os-3-concurrency.png',
    imageAlt: 'Intro to Operating Systems 3: Concurrency certificate from Codio via Coursera',
    imageWidth: 1210,
    imageHeight: 935,
    pdfUrl: '/certificates/cert-os-3-concurrency.pdf',
    credentialUrl: 'https://coursera.org/verify/FU0ELII68LFV',
  },
  {
    id: 'os-4-persistence',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Intro to Operating Systems 4: Persistence',
    issuer: 'Codio via Coursera',
    date: 'Oct 29, 2026',
    sortDate: '2026-10-29',
    imageSrc: '/certificates/cert-os-4-persistence.png',
    imageAlt: 'Intro to Operating Systems 4: Persistence certificate from Codio via Coursera',
    imageWidth: 1210,
    imageHeight: 935,
    pdfUrl: '/certificates/cert-os-4-persistence.pdf',
    credentialUrl: 'https://coursera.org/verify/GKSW38W8ZZTI',
  },
  {
    id: 'os-networking-essentials',
    category: 'Computer Science',
    typeLabel: 'Computer Science',
    title: 'Operating Systems & Networking Essentials',
    issuer: 'Great Learning',
    date: 'Oct 25, 2026',
    sortDate: '2026-10-25',
    imageSrc: '/certificates/cert-os-networking-essentials.png',
    imageAlt: 'Operating Systems & Networking Essentials certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/cert-os-networking-essentials.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/certificate/PAVGIWIU',
  },

  // Internships
  {
    id: 'intern-unified-mentor',
    category: 'Internships',
    typeLabel: 'Internship',
    title: 'Machine Learning Intern',
    issuer: 'Unified Mentor Pvt. Ltd.',
    date: 'Nov 2026 - Mar 2027',
    sortDate: '2026-11-01',
    isCurrent: true,
    comingSoon: true,
    imageSrc: '',
    credentialUrl: '',
  },
  {
    id: 'intern-livetech',
    category: 'Internships',
    typeLabel: 'Internship',
    title: 'Data Science and GenAI Intern',
    issuer: 'LiveTech India',
    date: 'Aug 30, 2025 (Jun - Aug 2025)',
    sortDate: '2025-08-30',
    imageSrc: '/certificates/intern-livetech-india.png',
    imageAlt: 'Certificate of Internship in Data Science and GenAI from LiveTech India',
    imageWidth: 1507,
    imageHeight: 2107,
    pdfUrl: '/certificates/intern-livetech-india.pdf',
    credentialUrl: '',
  },

  // Projects (Great Learning Project Certificates)
  {
    id: 'project-loan-approval-decision-trees',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Loan Approval using Decision Trees',
    issuer: 'Great Learning',
    date: 'Nov 18, 2026',
    sortDate: '2026-11-18',
    imageSrc: '/certificates/project-loan-approval-decision-trees.png',
    imageAlt: 'Loan Approval using Decision Trees project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-loan-approval-decision-trees.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-69A1AE4A2D44F88D',
  },
  {
    id: 'project-loan-approval-logistic-regression',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Loan Approval using Logistic Regression',
    issuer: 'Great Learning',
    date: 'Nov 18, 2026',
    sortDate: '2026-11-18',
    imageSrc: '/certificates/project-loan-approval-logistic-regression.png',
    imageAlt: 'Loan Approval using Logistic Regression project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-loan-approval-logistic-regression.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-E085E69EB8CB9000',
  },
  {
    id: 'project-customer-clustering',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Customer Clustering',
    issuer: 'Great Learning',
    date: 'Nov 17, 2026',
    sortDate: '2026-11-17',
    imageSrc: '/certificates/project-customer-clustering.png',
    imageAlt: 'Customer Clustering project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-customer-clustering.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-86EAD48CEE3ED5AD',
  },
  {
    id: 'project-revenue-prediction-linear-regression',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Revenue Prediction using Linear Regression',
    issuer: 'Great Learning',
    date: 'Nov 16, 2026',
    sortDate: '2026-11-16',
    imageSrc: '/certificates/project-revenue-prediction-linear-regression.png',
    imageAlt: 'Revenue Prediction using Linear Regression project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-revenue-prediction-linear-regression.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-042B077D92E57C6F',
  },
  {
    id: 'project-income-prediction-random-forests',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Income Prediction using Random Forests',
    issuer: 'Great Learning',
    date: 'Nov 15, 2026',
    sortDate: '2026-11-15',
    imageSrc: '/certificates/project-income-prediction-random-forests.png',
    imageAlt: 'Income Prediction using Random Forests project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-income-prediction-random-forests.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-7AF9ECA899415A2B',
  },
  {
    id: 'project-clothing-classification-cnn',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Clothing Classification using CNN',
    issuer: 'Great Learning',
    date: 'Nov 13, 2026',
    sortDate: '2026-11-13',
    imageSrc: '/certificates/project-clothing-classification-cnn.png',
    imageAlt: 'Clothing Classification using CNN project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-clothing-classification-cnn.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-EE4D9FE250B9A29E',
  },
  {
    id: 'project-digit-recognition-cnn',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Digit Recognition using CNN',
    issuer: 'Great Learning',
    date: 'Nov 13, 2026',
    sortDate: '2026-11-13',
    imageSrc: '/certificates/project-digit-recognition-cnn.png',
    imageAlt: 'Digit Recognition using CNN project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-digit-recognition-cnn.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-1C43DD0833A0AB3E',
  },
  {
    id: 'project-sentiment-analysis-rnn',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Sentiment Analysis using RNN',
    issuer: 'Great Learning',
    date: 'Nov 13, 2026',
    sortDate: '2026-11-13',
    imageSrc: '/certificates/project-sentiment-analysis-rnn.png',
    imageAlt: 'Sentiment Analysis using RNN project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-sentiment-analysis-rnn.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-B70131A6EB02EA03',
  },
  {
    id: 'project-virtual-banking',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Virtual Banking',
    issuer: 'Great Learning',
    date: 'Nov 2, 2026',
    sortDate: '2026-11-02',
    imageSrc: '/certificates/project-virtual-banking.png',
    imageAlt: 'Virtual Banking project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-virtual-banking.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-D3210409BEE148F5',
  },
  {
    id: 'project-wikipedia-extractor',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Wikipedia Extractor',
    issuer: 'Great Learning',
    date: 'Nov 2, 2026',
    sortDate: '2026-11-02',
    imageSrc: '/certificates/project-wikipedia-extractor.png',
    imageAlt: 'Wikipedia Extractor project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-wikipedia-extractor.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-2D8335E2E9BCE85D',
  },
  {
    id: 'project-virtual-pet-game',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Virtual Pet Game',
    issuer: 'Great Learning',
    date: 'Nov 2, 2026',
    sortDate: '2026-11-02',
    imageSrc: '/certificates/project-virtual-pet-game.png',
    imageAlt: 'Virtual Pet Game project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-virtual-pet-game.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-6B0DDD4FEB1A5992',
  },
  {
    id: 'project-password-generator',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Build-Your-Own Password Generator',
    issuer: 'Great Learning',
    date: 'Nov 1, 2026',
    sortDate: '2026-11-01',
    imageSrc: '/certificates/project-password-generator.png',
    imageAlt: 'Build-Your-Own Password Generator project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-password-generator.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-0C91F827E1E81FD6',
  },
  {
    id: 'project-rock-paper-scissors',
    category: 'Projects',
    typeLabel: 'Project',
    title: 'Rock-Paper-Scissors Game',
    issuer: 'Great Learning',
    date: 'Nov 1, 2026',
    sortDate: '2026-11-01',
    imageSrc: '/certificates/project-rock-paper-scissors.png',
    imageAlt: 'Rock-Paper-Scissors Game project certificate from Great Learning',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/project-rock-paper-scissors.pdf',
    credentialUrl: 'https://www.mygreatlearning.com/project-certificate/PC-5D88BD87BCAAA596',
  },

  // Participation
  {
    id: 'participation-amrut-fest-2k26',
    category: 'Participation',
    typeLabel: 'Participation',
    title: 'Participant, Amrut-Fest 2K26 (State-Level Technical Event)',
    issuer: 'Amrutvahini Polytechnic, Sangamner',
    date: 'Mar 24, 2026',
    sortDate: '2026-03-24',
    imageSrc: '/certificates/participation-amrut-fest-2k26.png',
    imageAlt: 'Amrut-Fest 2K26 state-level technical event participation certificate from Amrutvahini Polytechnic, Sangamner',
    imageWidth: 1588,
    imageHeight: 1983,
    pdfUrl: '/certificates/participation-amrut-fest-2k26.pdf',
    credentialUrl: '',
  },
  {
    id: 'participation-icat-aptitude-test',
    category: 'Participation',
    typeLabel: 'Participation',
    title: 'Internship Common Aptitude Test (iCAT)',
    issuer: 'iCAT',
    date: 'Jan 19, 2026',
    sortDate: '2026-01-19',
    imageSrc: '/certificates/participation-icat-aptitude-test.png',
    imageAlt: 'Internship Common Aptitude Test Certificate of Participation',
    imageWidth: 1286,
    imageHeight: 909,
    pdfUrl: '/certificates/participation-icat-aptitude-test.pdf',
    credentialUrl: '',
  },
];

// Sort newest first, undated last
const credentialItems: CredentialItem[] = [...rawCredentialItems].sort((a, b) => {
  if (!a.sortDate && !b.sortDate) return 0;
  if (!a.sortDate) return 1;
  if (!b.sortDate) return -1;
  return b.sortDate.localeCompare(a.sortDate);
});

const journeyItems: JourneyItem[] = [
  {
    id: 'unified-mentor-intern',
    role: 'Machine Learning Intern',
    organization: 'Unified Mentor Pvt. Ltd.',
    period: 'Nov 2026 - Mar 2027',
    description:
      'Selected for a four-month internship; building practical Machine Learning skills through internship activities.',
    type: 'internship',
    isCurrent: true,
    comingSoon: true,
  },
  {
    id: 'pcu-btech',
    role: 'B.Tech in Computer Science Engineering (AI/ML)',
    organization: 'Pimpri Chinchwad University (PCU), Pune, Maharashtra',
    period: '2026 - 2029',
    description:
      'Pursuing Bachelor of Technology in Computer Science Engineering specializing in Artificial Intelligence and Machine Learning.',
    type: 'education',
  },
  {
    id: 'jaihind-diploma',
    role: 'Diploma in Computer Engineering',
    organization: 'Jaihind Polytechnic, Kuran',
    period: '2023 - 2026',
    description: 'Completed MSBTE Diploma in Computer Engineering with 86.29%.',
    type: 'education',
  },
  {
    id: 'livetech-intern',
    role: 'Data Science and Generative AI Intern',
    organization: 'LiveTech India',
    period: 'Jun - Aug 2025',
    description:
      'Trained in Python programming, Data Science, and Generative AI concepts. Built a Memory Puzzle Game in Python and Pygame as the internship project.',
    type: 'internship',
    certificateId: 'intern-livetech',
  },
  {
    id: 'ssc-school',
    role: 'Secondary School Certificate (SSC)',
    organization: 'Kokan Education Society Venna Pandit-Tendulakar English Medium School',
    period: '2023',
    description: 'Completed Secondary School Certificate (SSC) with 70%.',
    type: 'education',
  },
];

const internshipCount = journeyItems.filter((item) => item.type === 'internship').length;

export const portfolioData = {
  brand: {
    logo: 'BJ.',
    name: 'Bhavesh Jaware',
    roleTitle: 'AI/ML & Data Science Student',
    copyrightYear: new Date().getFullYear(),
    lastUpdated: 'November 2026',
  },

  navLinks: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'projects', label: 'Projects', href: '#projects' },
    { id: 'github', label: 'GitHub', href: '#github' },
    { id: 'skills', label: 'Skills', href: '#skills' },
    { id: 'certifications', label: 'Credentials', href: '#certifications' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ] as NavLinkItem[],

  hero: {
    headlineOutlined: 'I BUILD',
    headlineSolidLine1: 'SMART THINGS',
    headlineSolidLine2: 'WITH AI',
    disciplines: 'PYTHON · MACHINE LEARNING · DATA SCIENCE · GENERATIVE AI',
    statement: 'AI/ML & Data Science student building with Python, ML and GenAI.',
    statusBadge: 'Open to AI/ML & Data Science roles',
    portraitSrc: '/assets/aistudio/me_4540bd95.png',
    portraitAlt: 'Bhavesh Jaware in a black suit, white shirt, and black tie',
    resumeUrl: '/resume.pdf',
    githubUrl: 'https://github.com/bhaveshjaware-07',
    linkedinUrl: 'https://www.linkedin.com/in/bhaveshjaware07',
    blurbs: [
      {
        title: 'AI/ML & Data Science',
        description: 'Machine learning, GenAI and data analysis',
      },
      {
        title: 'Python Development',
        description: 'Games, tools and OOP projects built from scratch',
      },
    ] as HeroBlurb[],
  },

  recruiterStrip: {
    statusLabel: 'Status: Open to AI/ML & Data Science roles',
    internshipCount,
    internshipLabel: internshipCount === 1 ? 'internship' : 'internships',
    location: 'Based in Roha, Maharashtra (India)',
  },

  about: {
    headingOutlined: 'ABOUT',
    headingSolid: 'ME',
    summary:
      'B.Tech student in Computer Science Engineering (AI/ML) with a Diploma in Computer Engineering and hands-on experience in Python, Data Science, and Generative AI. Currently interning in Machine Learning. Seeking opportunities in AI/ML, Data Science, and Software Development.',
    stats: [
      {
        value: internshipCount,
        label: 'Internships',
      },
      {
        value: credentialItems.length,
        label: 'Certifications',
      },
      {
        value: 86.29,
        decimals: 2,
        suffix: '%',
        label: 'Diploma (MSBTE)',
      },
      {
        value: 2029,
        prefix: 'B.Tech AI/ML ',
        label: 'Computer Science Engineering',
        displayText: 'B.Tech AI/ML 2029',
      },
    ] as StatItem[],
    languagesLine: 'English, Marathi, Hindi. Learning Japanese.',
    currentlyLearning: ['Machine Learning', 'SQL', 'Power BI', 'Japanese'],
  },

  marqueeItems: [
    'PYTHON',
    'MACHINE LEARNING',
    'DATA SCIENCE',
    'GENERATIVE AI',
    'SQL',
    'POWER BI',
  ],

  journey: {
    headingOutlined: 'MY',
    headingSolid: 'JOURNEY',
    items: journeyItems,
  },

  projects: {
    headingOutlined: 'SELECTED',
    headingSolid: 'PROJECTS',
    items: [
      {
        id: 'memory-puzzle-game',
        title: 'Memory Puzzle Game',
        category: 'Game',
        featured: true,
        badge: 'Built during LiveTech India internship, Jun-Aug 2025',
        tags: ['Python', 'Pygame', 'Desktop game'],
        shortDescription:
          'Interactive card-matching desktop game with Easy (2x2), Medium (4x4), and Hard (6x6) difficulty levels, timer, scoring, hints, lives, sound effects, light/dark themes, and a top-five fastest-players leaderboard.',
        fullDescription:
          'Built in Python and Pygame as the internship project during the Data Science and Generative AI internship at LiveTech India (Jun - Aug 2025). Players select from Easy (2x2), Medium (4x4), or Hard (6x6) difficulty grids, switch between light and dark themes, and play with an active timer, scoring, hints, lives, sound effects, and a top-five fastest-players leaderboard.',
        verifiedFeatures: [
          '3 difficulty levels (Easy 2x2, Medium 4x4, Hard 6x6)',
          'Player name input',
          'Timer',
          'Scoring',
          'Hints',
          'Lives',
          'Sound effects',
          'Light/dark themes',
          'Top-five fastest-players leaderboard',
        ],
        features: [
          '3 difficulty levels: Easy (2x2), Medium (4x4), and Hard (6x6)',
          'Player name entry screen prior to gameplay',
          'Timer and score calculation across rounds',
          'Hints and lives system for structured challenge',
          'Sound effects during gameplay',
          'Light and dark visual themes',
          'Top-five fastest-players leaderboard',
        ],
        techStack: ['Python', 'Pygame', 'Desktop game'],
        screenshots: [
          {
            id: 'select-difficulty',
            src: '/projects/memory-puzzle/01-select-difficulty.png',
            alt: 'Memory Puzzle Game Select Difficulty window with Easy (2x2), Medium (4x4), and Hard (6x6) buttons',
            caption: 'Select Difficulty screen with Easy (2x2), Medium (4x4), and Hard (6x6) options',
            width: 1018,
            height: 656,
          },
          {
            id: 'enter-name',
            src: '/projects/memory-puzzle/02-enter-name.png',
            alt: 'Memory Puzzle Game Enter Player Name window showing Enter Your Name prompt and input box',
            caption: 'Enter Player Name screen with "Enter Your Name" prompt and text input box',
            width: 816,
            height: 562,
          },
          {
            id: 'easy-2x2',
            src: '/projects/memory-puzzle/03-easy-2x2.png',
            alt: 'Memory Puzzle Game Easy 2x2 grid with Time, Player, Score, Exit, and Hint buttons',
            caption: 'Easy (2x2) game board showing Time, Player, Score, Exit, and Hint buttons',
            width: 1216,
            height: 1458,
          },
          {
            id: 'easy-match',
            src: '/projects/memory-puzzle/04-easy-match.png',
            alt: 'Memory Puzzle Game Easy 2x2 board showing matched green J pair and Score 1',
            caption: 'Easy (2x2) board with matched green "J" card pair and Score: 1',
            width: 1216,
            height: 1458,
          },
          {
            id: 'medium-4x4',
            src: '/projects/memory-puzzle/05-medium-4x4.png',
            alt: 'Memory Puzzle Game Medium 4x4 grid with 16 face-down cards and Exit and Hint buttons',
            caption: 'Medium (4x4) game board with 16 cards, Time, Player, Score, Exit, and Hint',
            width: 2208,
            height: 1436,
          },
          {
            id: 'medium-revealed',
            src: '/projects/memory-puzzle/06-medium-revealed.png',
            alt: 'Memory Puzzle Game Medium 4x4 grid showing revealed letter cards S, P, R, O, X, T, W, G',
            caption: 'Medium (4x4) grid displaying revealed letter cards (S, P, R, O, X, T, W, G)',
            width: 1216,
            height: 1458,
          },
          {
            id: 'hard-6x6',
            src: '/projects/memory-puzzle/07-hard-6x6.png',
            alt: 'Memory Puzzle Game Hard 6x6 grid with 36 cards and Exit and Hint buttons',
            caption: 'Hard (6x6) grid featuring 36 cards with Time, Player, and Score header',
            width: 1216,
            height: 1458,
          },
          {
            id: 'results-leaderboard',
            src: '/projects/memory-puzzle/08-results-leaderboard.png',
            alt: 'Memory Puzzle Game results screen showing completion time, Top 5 Fastest Players leaderboard, Play Again, and Exit',
            caption: 'Results screen with completion time, Top 5 Fastest Players leaderboard, Play Again, and Exit',
            width: 1216,
            height: 1458,
          },
        ],
        howToRun: 'pip install pygame\n# Run locally with Python 3 and Pygame once source file is present',
        whatILearned:
          'Debugging, testing, and user-interface design while building a complete Python and Pygame desktop game.',
        runtimeNote: 'Desktop game. Runs locally with Python and Pygame.',
        certificateId: 'intern-livetech',
        certificateLabel: 'Internship Certificate - LiveTech India',
        presentationUrl: '/projects/memory-puzzle/presentation.pdf',
        presentationLabel: 'Project Presentation',
        presentationSlides: Array.from({ length: 15 }, (_, idx) => ({
          src: `/projects/memory-puzzle/presentation-slide-${idx + 1}.png`,
          alt: `Memory Puzzle Game project presentation slide ${idx + 1} of 15`,
          width: 4000,
          height: 2250,
        })),
        githubUrl: '',
        demoUrl: '',
        demoVideoUrl: '',
      },
      {
        id: 'virtual-banking-system',
        title: 'Virtual Banking System',
        category: 'Python',
        badge: 'Course project · Great Learning',
        shortDescription:
          'Deposits, withdrawals, payee-based transfers, custom exceptions, and transaction history using OOP.',
        fullDescription:
          'Object-oriented Python banking application structured around clean class encapsulation and input validation. Supports deposits, withdrawals, payee-based transfers, custom exception classes for invalid operations, and transaction history logging.',
        features: [
          'Deposits and withdrawals with balance validation',
          'Payee-based fund transfers',
          'Custom exception handling for invalid account operations',
          'Structured transaction history logging using OOP',
        ],
        techStack: ['Python', 'OOP'],
        certificateId: 'project-virtual-banking',
        certificateLabel: 'Certificate of Completion',
        githubUrl: '',
        demoUrl: '',
      },
      {
        id: 'wikipedia-extractor',
        title: 'Wikipedia Extractor',
        category: 'Python',
        badge: 'Course project · Great Learning',
        shortDescription:
          'Retrieves and parses Wikipedia articles using Requests and BeautifulSoup with structured error handling.',
        fullDescription:
          'Python utility that retrieves live Wikipedia articles via HTTP Requests, parses structured HTML content with BeautifulSoup, and handles invalid topics or request failures cleanly.',
        features: [
          'HTTP article retrieval using Requests',
          'Structured HTML parsing with BeautifulSoup',
          'Error handling for failed lookups and network issues',
        ],
        techStack: ['Python', 'Requests', 'BeautifulSoup'],
        certificateId: 'project-wikipedia-extractor',
        certificateLabel: 'Certificate of Completion',
        githubUrl: '',
        demoUrl: '',
      },
      {
        id: 'customer-clustering',
        title: 'Customer Clustering',
        category: 'Data',
        badge: 'Course project · Great Learning',
        shortDescription:
          'Customer segmentation using K-Means clustering, Elbow/silhouette optimization, and 2D PCA visualization.',
        fullDescription:
          'Machine learning segmentation project built in Python on credit card customer behavior data. Preprocesses features with StandardScaler, determines optimal clusters via Elbow method and silhouette scoring, fits K-Means, projects segments with 2D PCA, and profiles cluster averages.',
        features: [
          'Feature engineering (Total_Visits) and StandardScaler standardization',
          'Elbow method and silhouette score evaluation across k=2 to 10',
          'K-Means clustering with 2D PCA projection and centroid plotting',
          'Unscaled segment profiling across credit limit, cards, visits, and calls',
        ],
        techStack: ['Python', 'Scikit-learn', 'Pandas', 'PCA'],
        certificateId: 'project-customer-clustering',
        certificateLabel: 'Certificate of Completion',
        githubUrl: '',
        demoUrl: '',
      },
    ] as ProjectItem[],
    upcomingProjects: [] as ProjectItem[],
  },

  github: {
    headingOutlined: 'OPEN',
    headingSolid: 'SOURCE',
    username: 'bhaveshjaware-07',
    profileUrl: 'https://github.com/bhaveshjaware-07',
  },

  skills: {
    headingOutlined: 'MY',
    headingSolid: 'SKILLS',
    groups: [
      {
        category: 'Languages',
        items: [
          {
            name: 'Python',
            proof: [
              'Memory Puzzle Game',
              'Virtual Banking System',
              'Wikipedia Extractor',
              'Customer Clustering',
              'Data Science and Generative AI Intern (LiveTech India)',
              'Master Python Programming',
              'Python Fundamentals for Beginners',
              'Master Data Science & Machine Learning in Python',
            ],
          },
          { name: 'Java' },
          { name: 'C' },
          { name: 'C++' },
        ],
      },
      {
        category: 'Web',
        items: [
          { name: 'HTML' },
          { name: 'CSS' },
          { name: 'JavaScript (fundamentals)' },
        ],
      },
      {
        category: 'Python Libraries',
        items: [
          {
            name: 'Pygame',
            proof: ['Memory Puzzle Game (LiveTech India Internship Project)'],
          },
          {
            name: 'Requests',
            proof: ['Wikipedia Extractor'],
          },
          {
            name: 'BeautifulSoup',
            proof: ['Wikipedia Extractor'],
          },
          {
            name: 'Pandas',
            proof: ['Customer Clustering'],
          },
          { name: 'Matplotlib' },
          { name: 'Seaborn' },
        ],
      },
      {
        category: 'AI/ML',
        items: [
          {
            name: 'Machine Learning',
            proof: [
              'Machine Learning Intern (Unified Mentor Pvt. Ltd.)',
              'Customer Clustering',
              'Master Data Science & Machine Learning in Python',
              'The Nuts and Bolts of Machine Learning',
              'Artificial Intelligence & Machine Learning (Top Performer)',
              'Artificial Intelligence and Machine Learning Course (Grade A)',
            ],
          },
          {
            name: 'Artificial Intelligence',
            proof: [
              'Master Artificial Intelligence',
              'Artificial Intelligence & Machine Learning (Top Performer)',
              'Artificial Intelligence and Machine Learning Course (Grade A)',
              'Digital Productivity with AI',
            ],
          },
          {
            name: 'Data Science',
            proof: [
              'Data Science and Generative AI Intern (LiveTech India)',
              'Master Data Science & Machine Learning in Python',
            ],
          },
          {
            name: 'Generative AI',
            proof: [
              'Data Science and Generative AI Intern (LiveTech India)',
              'Master Generative AI',
            ],
          },
        ],
      },
      {
        category: 'Core CS',
        items: [
          {
            name: 'Operating Systems',
            proof: [
              'Introduction to Operating Systems (4-Course Specialization)',
              'Operating Systems & Networking Essentials',
            ],
          },
          {
            name: 'Memory Management',
            proof: ['Intro to Operating Systems 2: Memory Management'],
          },
          {
            name: 'Concurrency',
            proof: ['Intro to Operating Systems 3: Concurrency'],
          },
          {
            name: 'File Systems',
            proof: ['Intro to Operating Systems 4: Persistence'],
          },
        ],
      },
      {
        category: 'Tools',
        items: [
          { name: 'VS Code' },
          { name: 'Git' },
          { name: 'GitHub' },
          {
            name: 'Microsoft Excel',
            proof: [
              'Master Data Analytics in SQL & Excel',
              'Master Data Analytics in Excel',
            ],
          },
          {
            name: 'SQL',
            proof: ['Master Data Analytics in SQL & Excel'],
          },
          { name: 'Power BI' },
          { name: 'Overleaf' },
        ],
      },
    ] as SkillGroup[],
  },

  credentials: {
    headingOutlined: 'MY',
    headingSolid: 'CREDENTIALS',
    filters: [
      'All',
      'AI & ML',
      'Python',
      'Data & Analytics',
      'Computer Science',
      'Internships',
      'Projects',
      'Participation',
    ] as const,
    items: credentialItems,
  },

  contact: {
    headingOutlined: "LET'S WORK",
    headingSolid: 'TOGETHER',
    emailAddress: 'bhaveshjaware07@gmail.com',
    resumeUrl: '/resume.pdf',
    cards: [
      {
        id: 'email',
        label: 'Email',
        value: 'bhaveshjaware07@gmail.com',
        href: 'mailto:bhaveshjaware07@gmail.com',
        isExternal: false,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        value: 'linkedin.com/in/bhaveshjaware07',
        href: 'https://www.linkedin.com/in/bhaveshjaware07',
        isExternal: true,
      },
      {
        id: 'github',
        label: 'GitHub',
        value: 'github.com/bhaveshjaware-07',
        href: 'https://github.com/bhaveshjaware-07',
        isExternal: true,
      },
      {
        id: 'location',
        label: 'Location',
        value: 'Roha, Raigad, Maharashtra, India',
      },
    ] as ContactCardItem[],
  },
};
