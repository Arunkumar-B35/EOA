const mongoose = require('mongoose');

const citationSchema = new mongoose.Schema(
  {
    faqId: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: '',
    },
    question: {
      type: String,
      default: '',
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
    },
    documentTitle: {
      type: String,
      required: true,
    },
    pageNumber: {
      type: Number,
      default: 1,
    },
    sectionTitle: {
      type: String,
      default: '',
    },
    snippet: {
      type: String,
      default: '',
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const chatMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    citations: {
      type: [citationSchema],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const chatHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organizationId: {
      type: String,
      default: 'default-org',
      required: true,
    },
    title: {
      type: String,
      default: 'Onboarding Assistant Conversation',
    },
    messages: {
      type: [chatMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

chatHistorySchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);

