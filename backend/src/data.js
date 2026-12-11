/**
 * ============================================================================
 * SAMPLE DEMONSTRATION KNOWLEDGE BASE DATASET (35 ONBOARDING FAQs)
 * ============================================================================
 * IMPORTANT NOTICE:
 * - The policies, leave entitlements, working hours, payroll timelines, and
 *   benefits below are SAMPLE DEMONSTRATION DATA for onboarding prototyping.
 * - Replace this file's records with your organization's verified HR handbook
 *   content before deploying to employees in production.
 * ============================================================================
 */

const DATASET_NOTICE =
  'Sample demonstration company policies for onboarding testing. Replace with official HR handbook policies before production use.';

const onboardingFaqs = [
  {
    id: 'faq_001',
    category: 'Onboarding Process',
    question: 'What is the overall employee onboarding process?',
    answer:
      '[Demo Policy] Your onboarding runs across three milestones: Day 1 (account activation, HR document verification, and IT laptop setup), Week 1 (compliance training, handbook review, and team introductions), and Days 15-30 (role-specific training and 30-day manager check-in). You can track every assigned item in your Employee Dashboard.',
    keywords: ['onboarding', 'process', 'steps', 'first day', 'checklist', 'new hire'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_002',
    category: 'Joining Documents',
    question: 'What documents should I submit when joining?',
    answer:
      '[Demo Policy] Within your first 3 business days, please submit: (1) a signed offer letter and NDA, (2) government-issued photo ID (passport or national ID/driver license), (3) tax withholding and payroll forms, (4) bank account details for direct deposit, and (5) emergency contact information.',
    keywords: ['documents', 'joining', 'submit', 'paperwork', 'offer letter', 'id', 'tax'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_003',
    category: 'Employee Registration',
    question: 'How does employee account registration work?',
    answer:
      '[Demo Policy] Employee accounts are provisioned directly by HR administrators prior to your start date—public self-registration is disabled for security. Once HR creates your profile, you receive your corporate login credentials and are prompted to update your password upon first sign-in.',
    keywords: ['registration', 'account', 'signup', 'login', 'credentials', 'hr'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_004',
    category: 'Company Overview',
    question: 'Can you introduce the company and its mission?',
    answer:
      '[Demo Policy] Welcome to the organization! We build modern enterprise software with a focus on reliability, customer trust, and collaborative engineering. Cross-functional teams operate across Engineering, Product, Design, Operations, and People/HR with transparent quarterly goals.',
    keywords: ['company', 'introduction', 'mission', 'culture', 'overview', 'about'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_005',
    category: 'HR Contact',
    question: 'How can I contact the HR department?',
    answer:
      '[Demo Policy] You can reach the People & HR team via the HR service email (hr@onboardai.local), through your assigned HR manager listed on your Profile page, or during daily HR drop-in office hours from 10:00 AM to 12:00 PM local time.',
    keywords: ['hr', 'contact', 'human resources', 'email', 'manager', 'reach'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_006',
    category: 'Employee ID',
    question: 'How is my Employee ID generated and where can I find it?',
    answer:
      '[Demo Policy] Your unique Employee ID (for example, EMP-1001) is automatically assigned by HR when your onboarding record is created. You can view your Employee ID anytime on your Employee Dashboard and My Profile page.',
    keywords: ['employee id', 'emp', 'badge', 'identifier', 'profile'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_007',
    category: 'Working Hours',
    question: 'What are the company working hours?',
    answer:
      '[Demo Policy] Standard full-time working hours are Monday through Friday, 9:00 AM to 6:00 PM local time (including a 1-hour lunch break), with core collaboration hours between 10:00 AM and 4:00 PM so distributed teams can overlap for meetings.',
    keywords: ['working hours', 'schedule', 'timing', 'core hours', 'shift', 'workday'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_008',
    category: 'Attendance Policy',
    question: 'What is the office attendance policy?',
    answer:
      '[Demo Policy] Employees in hybrid roles are expected in-office Tuesday through Thursday (or as agreed with their manager), while remote-designated employees log attendance via daily team standups and core-hour availability. Please notify your manager before 9:30 AM if you will be delayed or absent.',
    keywords: ['attendance', 'office', 'punctuality', 'hybrid', 'check-in'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_009',
    category: 'Work From Home',
    question: 'What is the work-from-home policy?',
    answer:
      '[Demo Policy] Eligible employees may work from home up to 2 days per week under our hybrid model (or full-time for designated remote roles) with manager approval. When working remotely, maintain reliable internet connectivity, join video meetings during core hours, and follow company security guidelines.',
    keywords: ['work from home', 'wfh', 'remote', 'hybrid', 'telecommute'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_010',
    category: 'Leave Policy',
    question: 'How do I apply for leave and what are the general leave policies?',
    answer:
      '[Demo Policy] Submit leave requests in the HR leave portal at least 3 business days in advance for planned time off (or as early as possible for urgent sick leave). Requests are routed to your reporting manager for approval, and balances are tracked monthly.',
    keywords: ['leave', 'apply', 'time off', 'pto', 'request', 'vacation'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_011',
    category: 'Leave Policy',
    question: 'What is the casual leave policy?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, full-time employees are allocated up to 8 days of paid casual leave per calendar year for personal errands or short unplanned needs. Casual leave generally cannot exceed 3 consecutive days without special manager approval.',
    keywords: ['casual leave', 'personal leave', 'short leave', 'days'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_012',
    category: 'Leave Policy',
    question: 'What is the sick leave policy?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, employees receive up to 10 days of paid sick leave per year for illness or medical appointments. Notify your manager on the morning of absence; absences exceeding 3 consecutive days may require a medical certificate.',
    keywords: ['sick leave', 'medical', 'illness', 'doctor', 'health'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_013',
    category: 'Leave Policy',
    question: 'What is the annual leave entitlement?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, full-time employees accrue 15 days of paid annual leave per year (prorated from your joining date during your first year). Up to 5 unused annual leave days may carry over into the next calendar year.',
    keywords: ['annual leave', 'vacation', 'earned leave', 'pto', 'carry over'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_014',
    category: 'Holiday Policy',
    question: 'What is the company holiday policy?',
    answer:
      '[Demo Policy] The company observes 10 scheduled public holidays each year plus 2 floating cultural/personal holidays. The annual regional holiday calendar is published in the Company Resources section at the start of every year.',
    keywords: ['holiday', 'public holiday', 'floating holiday', 'calendar', 'festivals'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_015',
    category: 'Payroll & Compensation',
    question: 'How and when are employee salaries paid?',
    answer:
      '[Demo Policy] Salaries are processed monthly via direct bank transfer on the last business day of each calendar month. New hires joining after the payroll cutoff (the 20th of the month) receive prorated pay in the following payroll cycle.',
    keywords: ['salary', 'payroll', 'payment', 'payday', 'compensation', 'deposit'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_016',
    category: 'Payroll & Compensation',
    question: 'Where can I view and download my payslips?',
    answer:
      '[Demo Policy] Monthly itemized payslips (showing gross earnings, tax deductions, and net pay) are published to the Payroll Portal within 24 hours of salary disbursement. Contact payroll@onboardai.local if you notice any discrepancy.',
    keywords: ['payslip', 'pay stub', 'salary slip', 'tax', 'deductions'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_017',
    category: 'Payroll & Compensation',
    question: 'How do I register or update my bank account for salary payments?',
    answer:
      '[Demo Policy] Submit your bank account number, routing/IFSC/SWIFT code, and a voided check or bank verification letter through the HR onboarding documentation task during Week 1. Any future bank changes require identity re-verification with HR.',
    keywords: ['bank account', 'direct deposit', 'routing', 'ifsc', 'banking'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_018',
    category: 'Employee Benefits',
    question: 'What general employee benefits are offered?',
    answer:
      '[Demo Policy] Sample demonstration benefits include medical insurance coverage, an annual learning & development stipend, home-office setup allowance for remote hires, paid parental leave, and wellness days. Exact eligibility depends on your employment contract and region.',
    keywords: ['benefits', 'perks', 'stipend', 'wellness', 'parental leave'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_019',
    category: 'Health Insurance',
    question: 'How does employee health insurance enrollment work?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, full-time employees are eligible to enroll in the group health insurance plan within 30 days of their joining date. You may add a spouse and eligible dependents during the onboarding enrollment window via HR.',
    keywords: ['health insurance', 'medical', 'coverage', 'dependents', 'enrollment'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_020',
    category: 'IT Setup',
    question: 'How does laptop allocation work for new employees?',
    answer:
      '[Demo Policy] A standard developer or business laptop is provisioned by IT prior to your start date based on your job role. In-office hires collect their laptop at Day 1 IT orientation; remote hires receive tracked courier delivery 2-3 days before joining.',
    keywords: ['laptop', 'allocation', 'macbook', 'computer', 'hardware', 'new hire'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_021',
    category: 'IT Setup',
    question: 'How can I request additional IT equipment or accessories?',
    answer:
      '[Demo Policy] To request monitors, keyboards, headsets, or ergonomic accessories, open an IT Equipment Request ticket in the IT Helpdesk portal (it-support@onboardai.local) with your manager approval attached.',
    keywords: ['it equipment', 'request', 'monitor', 'keyboard', 'headset', 'accessories'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_022',
    category: 'IT Setup',
    question: 'How do I access and set up my official corporate email account?',
    answer:
      '[Demo Policy] Your official corporate email (firstname.lastname@onboardai.local) is created 24 hours before your start date. Temporary activation instructions are sent to your personal email; on first sign-in you must enroll in Multi-Factor Authentication (MFA).',
    keywords: ['email', 'official email', 'corporate email', 'mfa', 'setup', 'inbox'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_023',
    category: 'IT Security',
    question: 'What is the password reset procedure if I am locked out?',
    answer:
      '[Demo Policy] Use the self-service SSO password reset link with your enrolled MFA device. If your MFA device is unavailable or your account is locked, contact IT Support (it-support@onboardai.local) for identity verification and a temporary reset.',
    keywords: ['password', 'reset', 'locked out', 'mfa', 'sso', 'forgot'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_024',
    category: 'IT Setup',
    question: 'How do I request approval to install new software?',
    answer:
      '[Demo Policy] Pre-approved tools are available in the Company Software Catalog on your laptop. To install third-party or licensed software not in the catalog, submit a Software Request ticket specifying business justification so IT Security can review licensing and safety.',
    keywords: ['software', 'installation', 'license', 'tools', 'apps', 'approval'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_025',
    category: 'IT Setup',
    question: 'How do I connect to the company Wi-Fi network?',
    answer:
      '[Demo Policy] In-office employees should connect to the encrypted corporate SSID ("OnboardCorp-Secure") using their corporate SSO username and password. Visitors and personal phones must use the separate Guest Wi-Fi network; never share Wi-Fi credentials externally.',
    keywords: ['wifi', 'wi-fi', 'network', 'internet', 'ssid', 'office network'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_026',
    category: 'Training & Development',
    question: 'What training and development programs are available?',
    answer:
      '[Demo Policy] All new hires complete mandatory Security & Compliance training during Week 1, followed by role-specific technical or product bootcamps. Full-time employees also have access to online learning platforms and a sample annual learning stipend with manager approval.',
    keywords: ['training', 'development', 'learning', 'courses', 'bootcamp', 'stipend'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_027',
    category: 'Performance Evaluation',
    question: 'How does employee performance evaluation work?',
    answer:
      '[Demo Policy] Performance check-ins take place bi-annually (mid-year developmental review and annual performance cycle), alongside regular 1:1 coaching with your manager. Evaluations measure role goals, collaboration, and core values.',
    keywords: ['performance', 'evaluation', 'review', 'appraisal', 'goals', 'feedback'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_028',
    category: 'Probation Policy',
    question: 'What is the probation period for new employees?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, newly joined full-time employees complete a 90-day (3-month) probation period with milestone reviews at Day 30, Day 60, and Day 90. Successful completion confirms regular employment status.',
    keywords: ['probation', '90 days', '3 months', 'confirmation', 'trial period'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_029',
    category: 'Offboarding & Resignation',
    question: 'What are the resignation and notice period procedures?',
    answer:
      '[Demo Policy] Under the sample demonstration policy, employees intending to resign should submit written notice to their reporting manager and HR in accordance with their employment agreement (typically 30 days notice). HR coordinates knowledge transfer, exit interviews, and return of IT assets.',
    keywords: ['resignation', 'notice period', 'offboarding', 'exit', 'leave company'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_030',
    category: 'Workplace Guidelines',
    question: 'What are the core workplace rules and code of conduct?',
    answer:
      '[Demo Policy] All employees must uphold respectful, harassment-free workplace conduct, protect confidential company and customer data, lock workstations when unattended, and follow conflict-of-interest and acceptable IT use policies.',
    keywords: ['workplace rules', 'regulations', 'code of conduct', 'compliance', 'ethics'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_031',
    category: 'Grievance Redressal',
    question: 'What is the employee grievance procedure?',
    answer:
      '[Demo Policy] If you experience a workplace concern or policy violation, first discuss it with your manager if comfortable, or escalate confidentially to HR (hr@onboardai.local) or the Ethics & Grievance Committee. All complaints are investigated promptly without retaliation.',
    keywords: ['grievance', 'complaint', 'harassment', 'ethics', 'escalate', 'concern'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_032',
    category: 'HR Support',
    question: 'Who should I contact for HR support and general onboarding help?',
    answer:
      '[Demo Policy] For onboarding questions, document verification, leave queries, or payroll support, contact HR Support at hr@onboardai.local or message your assigned HR manager. For IT issues, contact it-support@onboardai.local.',
    keywords: ['hr support', 'helpdesk', 'it support', 'contact', 'assistance'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_033',
    category: 'Safety & Emergencies',
    question: 'What are the emergency contact and workplace safety procedures?',
    answer:
      '[Demo Policy] In an on-site emergency, call local emergency services immediately and notify Building Security and HR. Familiarize yourself with floor fire exits and assembly points during Day 1 orientation, and keep your personal emergency contact updated in your HR profile.',
    keywords: ['emergency', 'safety', 'fire', 'security', 'medical emergency', 'contact'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_034',
    category: 'Office Facilities',
    question: 'Where are the office locations and what facilities are available?',
    answer:
      '[Demo Policy] Sample office hubs include quiet focus pods, bookable conference rooms, stocked kitchen pantries, mother/wellness rooms, and badge-secured bike storage. Access badges are issued at reception on Day 1 after photo ID verification.',
    keywords: ['office', 'location', 'facilities', 'badge', 'parking', 'meeting rooms'],
    isDemoPolicy: true,
  },
  {
    id: 'faq_035',
    category: 'Resource Access',
    question: 'How do employees access onboarding handbooks and company resources?',
    answer:
      '[Demo Policy] Log in to the Employee Onboarding Assistant and open "My Resources" to view and download handbooks, IT guides, and leave policies authorized for your role and department, or ask questions directly in the AI Assistant.',
    keywords: ['resources', 'handbook', 'guides', 'download', 'policies', 'access'],
    isDemoPolicy: true,
  },
];

module.exports = {
  onboardingFaqs,
  DATASET_NOTICE,
};
