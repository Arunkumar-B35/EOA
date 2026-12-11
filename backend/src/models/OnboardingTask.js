const mongoose = require('mongoose');

const onboardingTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Assigned employee is required'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigner is required'],
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OnboardingTemplate',
      default: null,
    },
    category: {
      type: String,
      enum: ['documentation', 'it_setup', 'compliance', 'training', 'orientation', 'other'],
      default: 'other',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    completedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
    },
    organizationId: {
      type: String,
      default: 'default-org',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

onboardingTaskSchema.index({ employeeId: 1, status: 1 });
onboardingTaskSchema.index({ organizationId: 1, dueDate: 1 });
onboardingTaskSchema.index({ organizationId: 1, status: 1 });

onboardingTaskSchema.virtual('isOverdue').get(function isOverdue() {
  if (this.status === 'completed' || !this.dueDate) {
    return false;
  }
  return new Date(this.dueDate) < new Date();
});

onboardingTaskSchema.virtual('effectiveStatus').get(function effectiveStatus() {
  if (this.status !== 'completed' && this.dueDate && new Date(this.dueDate) < new Date()) {
    return 'overdue';
  }
  return this.status;
});

module.exports = mongoose.model('OnboardingTask', onboardingTaskSchema);

