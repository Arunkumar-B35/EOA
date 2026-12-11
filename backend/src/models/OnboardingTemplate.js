const mongoose = require('mongoose');

const templateTaskItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Template task title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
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
    relativeDueDays: {
      type: Number,
      min: 0,
      max: 365,
      default: 7,
    },
  },
  { _id: true }
);

const onboardingTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Template name is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      default: 'All',
    },
    jobRole: {
      type: String,
      trim: true,
      default: 'General',
    },
    tasks: {
      type: [templateTaskItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Template must contain at least one task',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    organizationId: {
      type: String,
      default: 'default-org',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

onboardingTemplateSchema.index({ organizationId: 1, department: 1, isActive: 1 });

module.exports = mongoose.model('OnboardingTemplate', onboardingTemplateSchema);

