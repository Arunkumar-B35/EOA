const express = require('express');
const aiController = require('../controllers/aiController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { aiChatRateLimiter } = require('../middleware/rateLimiter');
const { uploadAiDocumentMiddleware } = require('../middleware/upload');
const {
  chatSchema,
  askSchema,
  ingestFaqSchema,
  uploadDocumentSchema,
  documentIdParamSchema,
} = require('../validators/aiValidator');

const router = express.Router();

// Public AI service health check (returns readiness without exposing secrets)
router.get('/health', aiController.health);

router.use(authenticate);

// FAQ + Knowledge Base RAG endpoints
router.post('/ask', aiChatRateLimiter, validate(askSchema), aiController.ask);
router.post('/ingest-faq', authorize('admin'), validate(ingestFaqSchema), aiController.ingestFaq);

// Document-backed chat & history endpoints
router.post('/chat', aiChatRateLimiter, validate(chatSchema), aiController.chat);
router.get('/chat/history', aiController.getChatHistory);
router.delete('/chat/history', aiController.clearChatHistory);

router.post(
  '/documents/upload',
  authorize('admin'),
  uploadAiDocumentMiddleware.single('file'),
  validate(uploadDocumentSchema),
  aiController.uploadDocument
);
router.get('/documents', aiController.listDocuments);
router.delete('/documents/:id', authorize('admin'), validate(documentIdParamSchema), aiController.deleteDocument);

module.exports = router;
