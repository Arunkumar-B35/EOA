const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required'],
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
    status: {
      type: String,
      enum: ['processing', 'indexed', 'failed'],
      default: 'processing',
    },
    chunkCount: {
      type: Number,
      default: 0,
    },
    pageCount: {
      type: Number,
      default: 1,
    },
    vectorIds: {
      type: [String],
      default: [],
    },
    errorMessage: {
      type: String,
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
  }
);

documentSchema.index({ organizationId: 1, status: 1, accessLevel: 1 });

module.exports = mongoose.model('Document', documentSchema);

