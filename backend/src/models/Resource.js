const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    category: {
      type: String,
      enum: [
        'handbook',
        'policy',
        'hr_guideline',
        'it_guide',
        'leave_policy',
        'workplace_guideline',
        'onboarding_instruction',
      ],
      default: 'policy',
    },
    fileName: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    storagePath: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    accessLevel: {
      type: String,
      enum: ['all', 'admin', 'department'],
      default: 'all',
    },
    allowedDepartments: {
      type: [String],
      default: [],
    },
    downloadCount: {
      type: Number,
      default: 0,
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

resourceSchema.index({ organizationId: 1, category: 1, accessLevel: 1 });

module.exports = mongoose.model('Resource', resourceSchema);

