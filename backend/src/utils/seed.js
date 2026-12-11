const { connectDB, disconnectDB } = require('../config/db');
const env = require('../config/env');
const User = require('../models/User');
const Employee = require('../models/Employee');
const OnboardingTemplate = require('../models/OnboardingTemplate');
const OnboardingTask = require('../models/OnboardingTask');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { syncEmployeeOnboardingStatus } = require('../services/progressService');

async function seedDatabase() {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@onboardai.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin123!';
  const employeeEmail = process.env.SEED_EMPLOYEE_EMAIL || 'employee@onboardai.local';
  const employeePassword = process.env.SEED_EMPLOYEE_PASSWORD || 'ChangeMeEmployee123!';
  const orgId = env.defaultOrgId;

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Clara Vance (HR Lead)',
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'admin',
      organizationId: orgId,
    });
    console.log(`Created admin user: ${adminEmail}`);
  }

  let template = await OnboardingTemplate.findOne({ name: 'Standard Enterprise Onboarding', organizationId: orgId });
  if (!template) {
    template = await OnboardingTemplate.create({
      name: 'Standard Enterprise Onboarding',
      description: 'Core 30-day onboarding checklist covering documentation, IT setup, security, and team orientation.',
      department: 'All',
      jobRole: 'General',
      createdBy: admin._id,
      organizationId: orgId,
      tasks: [
        {
          title: 'Submit signed offer letter and tax verification forms',
          description: 'Upload completed tax forms, government ID verification, and signed NDA in the HR portal.',
          category: 'documentation',
          priority: 'urgent',
          relativeDueDays: 2,
        },
        {
          title: 'Complete laptop & SSO MFA setup',
          description: 'Set up corporate email, SSO, password manager, and hardware MFA key with IT support.',
          category: 'it_setup',
          priority: 'high',
          relativeDueDays: 3,
        },
        {
          title: 'Complete Information Security & Compliance training',
          description: 'Finish the mandatory SOC2 & data privacy awareness module and pass the quiz.',
          category: 'compliance',
          priority: 'high',
          relativeDueDays: 7,
        },
        {
          title: 'Review Employee Handbook & Leave Policy',
          description: 'Read company remote work guidelines, leave entitlement, and expense reimbursement procedures.',
          category: 'orientation',
          priority: 'medium',
          relativeDueDays: 10,
        },
        {
          title: 'Attend 1:1 with Engineering / Department Manager',
          description: 'Align on 30-60-90 day goals and team rituals.',
          category: 'training',
          priority: 'medium',
          relativeDueDays: 14,
        },
      ],
    });
    console.log('Created default onboarding template');
  }

  const sampleEmployees = [
    {
      fullName: 'Jordan Mercer',
      email: employeeEmail,
      password: employeePassword,
      employeeId: 'EMP-1001',
      department: 'Engineering',
      jobRole: 'Full-Stack Software Engineer',
      joiningOffsetDays: -5,
      location: 'Remote (US)',
      taskStatuses: ['completed', 'completed', 'in_progress', 'pending', 'pending'],
    },
    {
      fullName: 'Priya Nair',
      email: 'priya.nair@onboardai.local',
      password: employeePassword,
      employeeId: 'EMP-1002',
      department: 'Product',
      jobRole: 'Product Manager',
      joiningOffsetDays: -16,
      location: 'New York, NY',
      taskStatuses: ['completed', 'completed', 'completed', 'completed', 'completed'],
    },
    {
      fullName: 'Liam OConnor',
      email: 'liam.oconnor@onboardai.local',
      password: employeePassword,
      employeeId: 'EMP-1003',
      department: 'Design',
      jobRole: 'Senior UX Designer',
      joiningOffsetDays: -12,
      location: 'Austin, TX',
      taskStatuses: ['completed', 'in_progress', 'pending', 'pending', 'pending'],
    },
    {
      fullName: 'Sofia Alvarez',
      email: 'sofia.alvarez@onboardai.local',
      password: employeePassword,
      employeeId: 'EMP-1004',
      department: 'Engineering',
      jobRole: 'DevOps Engineer',
      joiningOffsetDays: -2,
      location: 'Seattle, WA',
      taskStatuses: ['pending', 'pending', 'pending', 'pending', 'pending'],
    },
  ];

  const now = new Date();
  for (const sample of sampleEmployees) {
    let user = await User.findOne({ email: sample.email });
    if (!user) {
      user = await User.create({
        name: sample.fullName,
        email: sample.email,
        passwordHash: sample.password,
        role: 'employee',
        organizationId: orgId,
      });
    }

    let emp = await Employee.findOne({ employeeId: sample.employeeId });
    if (!emp) {
      const joiningDate = new Date(now.getTime() + sample.joiningOffsetDays * 24 * 60 * 60 * 1000);
      emp = await Employee.create({
        userId: user._id,
        employeeId: sample.employeeId,
        fullName: sample.fullName,
        email: sample.email,
        department: sample.department,
        jobRole: sample.jobRole,
        joiningDate,
        assignedHrManager: admin._id,
        location: sample.location,
        organizationId: orgId,
      });

      const taskDocs = template.tasks.map((t, idx) => {
        const status = sample.taskStatuses[idx] || 'pending';
        const dueDate = new Date(joiningDate.getTime() + t.relativeDueDays * 24 * 60 * 60 * 1000);
        return {
          title: t.title,
          description: t.description,
          employeeId: emp._id,
          assignedBy: admin._id,
          templateId: template._id,
          category: t.category,
          priority: t.priority,
          status,
          dueDate,
          completedAt: status === 'completed' ? new Date() : null,
          organizationId: orgId,
        };
      });

      await OnboardingTask.insertMany(taskDocs);
      await syncEmployeeOnboardingStatus(emp._id);

      await Notification.create({
        recipientUserId: user._id,
        type: 'task_assigned',
        title: 'Welcome to the team!',
        message: `Your onboarding checklist (${taskDocs.length} tasks) is ready.`,
        relatedEmployeeId: emp._id,
        organizationId: orgId,
      });

      await ActivityLog.create({
        actorUserId: admin._id,
        actorName: admin.name,
        actorRole: 'admin',
        action: 'employee_created',
        entityType: 'Employee',
        entityId: emp._id,
        description: `Onboarded ${emp.fullName} (${emp.employeeId}) in ${emp.department}`,
        organizationId: orgId,
      });

      console.log(`Seeded employee: ${emp.fullName} (${emp.email})`);
    }
  }

  console.log('Seed completed successfully.');
  await disconnectDB();
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

