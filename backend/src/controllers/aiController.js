const fs = require('fs');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const ChatHistory = require('../models/ChatHistory');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const ragService = require('../services/ragService');
const faqRagService = require('../services/faqRagService');
const faqIngestionService = require('../services/faqIngestionService');
const { logActivity } = require('../services/activityService');

function mapCitationsForHistory(items = []) {
  return items.map((item) => ({
    ...(item.id ? { faqId: String(item.id) } : {}),
    ...(item.category ? { category: item.category } : {}),
    ...(item.question ? { question: item.question } : {}),
    ...(item.documentId && mongoose.Types.ObjectId.isValid(item.documentId)
      ? { documentId: item.documentId }
      : {}),
    documentTitle: item.documentTitle || item.question || item.category || 'Knowledge Base',
    pageNumber: item.pageNumber || 1,
    sectionTitle: item.sectionTitle || item.category || '',
    snippet: item.snippet || '',
    score: typeof item.score === 'number' ? item.score : 0,
  }));
}

async function appendChatMessages(user, question, answer, citations) {
  let history = await ChatHistory.findOne({
    userId: user._id,
    organizationId: user.organizationId,
  });

  if (!history) {
    history = await ChatHistory.create({
      userId: user._id,
      organizationId: user.organizationId,
      messages: [],
    });
  }

  history.messages.push(
    { role: 'user', content: question, citations: [] },
    { role: 'assistant', content: answer, citations: mapCitationsForHistory(citations) }
  );
  await history.save();
  return history;
}

const health = asyncHandler(async (_req, res) => {
  const status = await faqRagService.getAiHealth();
  return res.status(200).json({
    success: true,
    message: 'AI service status retrieved',
    ...status,
  });
});

const ask = asyncHandler(async (req, res) => {
  const { question } = req.body;

  const result = await faqRagService.askAssistant({
    question,
    user: req.user,
    employee: req.employee,
  });

  const history = await appendChatMessages(req.user, question, result.answer, result.sources);

  const cleanSources = result.sources.map((s) => ({
    id: s.id,
    category: s.category,
    question: s.question,
    ...(s.documentTitle ? { documentTitle: s.documentTitle } : {}),
    ...(s.pageNumber ? { pageNumber: s.pageNumber } : {}),
  }));

  return res.status(200).json({
    success: true,
    question: result.question,
    answer: result.answer,
    sources: cleanSources,
    confidence: result.confidence,
    foundRelevantContext: result.foundRelevantContext,
    data: {
      question: result.question,
      answer: result.answer,
      sources: cleanSources,
      confidence: result.confidence,
      foundRelevantContext: result.foundRelevantContext,
      messages: history.messages,
    },
  });
});

const ingestFaq = asyncHandler(async (req, res) => {
  const force = Boolean(req.body?.force);
  const result = await faqIngestionService.ingestFaqs({
    organizationId: req.user.organizationId,
    force,
  });

  await logActivity({
    actorUser: req.user,
    action: 'ai_faq_ingested',
    entityType: 'KnowledgeBase',
    description: `Ingested ${result.totalRecords} onboarding FAQ records into Pinecone (${result.upsertedCount} upserted, ${result.skippedCount} skipped)`,
  });

  return res.status(200).json({
    success: true,
    message: 'Employee onboarding FAQ data successfully ingested into Pinecone',
    totalRecords: result.totalRecords,
    data: result,
  });
});

const chat = asyncHandler(async (req, res) => {
  const { question } = req.body;

  const result = await ragService.queryKnowledgeBase({
    question,
    user: req.user,
    employee: req.employee,
  });

  const history = await appendChatMessages(req.user, question, result.answer, result.citations);

  return sendSuccess(res, {
    message: 'AI response generated',
    data: {
      answer: result.answer,
      citations: result.citations,
      foundRelevantContext: result.foundRelevantContext,
      messages: history.messages,
    },
  });
});

const getChatHistory = asyncHandler(async (req, res) => {
  const history = await ChatHistory.findOne({
    userId: req.user._id,
    organizationId: req.user.organizationId,
  });

  return sendSuccess(res, {
    message: 'Chat history retrieved',
    data: {
      messages: history?.messages || [],
    },
  });
});

const clearChatHistory = asyncHandler(async (req, res) => {
  await ChatHistory.findOneAndUpdate(
    { userId: req.user._id, organizationId: req.user.organizationId },
    { $set: { messages: [] } }
  );

  return sendSuccess(res, {
    message: 'Conversation cleared',
    data: { messages: [] },
  });
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please upload a PDF, DOCX, TXT, or MD document.', 400);
  }

  const { title, description, category, accessLevel, allowedDepartments } = req.body;

  const doc = await Document.create({
    title,
    description,
    category,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    storagePath: req.file.path,
    uploadedBy: req.user._id,
    accessLevel,
    allowedDepartments,
    status: 'processing',
    organizationId: req.user.organizationId,
  });

  const indexedDoc = await ragService.ingestDocument(doc, req.file.path);

  await logActivity({
    actorUser: req.user,
    action: 'ai_document_indexed',
    entityType: 'Document',
    entityId: indexedDoc._id,
    description: `Indexed AI knowledge base document "${indexedDoc.title}" (${indexedDoc.chunkCount} chunks)`,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Document uploaded and indexed into AI knowledge base',
    data: indexedDoc,
  });
});

const listDocuments = asyncHandler(async (req, res) => {
  const filter = { organizationId: req.user.organizationId };

  if (req.user.role !== 'admin') {
    filter.status = 'indexed';
    const accessOr = [{ accessLevel: 'all' }];
    if (req.employee?.department) {
      accessOr.push({ accessLevel: 'department', allowedDepartments: req.employee.department });
    }
    filter.$or = accessOr;
  }

  const documents = await Document.find(filter)
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  return sendSuccess(res, {
    message: 'AI knowledge base documents retrieved',
    data: documents,
  });
});

const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId,
  });

  if (!doc) {
    throw new AppError('Document not found.', 404);
  }

  await ragService.deleteDocumentVectors(doc);

  if (doc.storagePath && fs.existsSync(doc.storagePath)) {
    fs.unlinkSync(doc.storagePath);
  }

  await logActivity({
    actorUser: req.user,
    action: 'ai_document_deleted',
    entityType: 'Document',
    entityId: doc._id,
    description: `Removed document "${doc.title}" from AI knowledge base`,
  });

  return sendSuccess(res, {
    message: 'Document and its embeddings deleted successfully',
    data: null,
  });
});

module.exports = {
  health,
  ask,
  ingestFaq,
  chat,
  getChatHistory,
  clearChatHistory,
  uploadDocument,
  listDocuments,
  deleteDocument,
};
