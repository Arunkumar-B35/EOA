const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');
const { ensureDirSync } = require('../utils/fsHelper');
const AppError = require('../utils/AppError');

const RESOURCE_EXTENSIONS = new Set(['.pdf', '.docx', '.doc', '.txt', '.md', '.png', '.jpg', '.jpeg']);
const RESOURCE_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'text/markdown',
  'image/png',
  'image/jpeg',
]);

const AI_DOC_EXTENSIONS = new Set(['.pdf', '.docx', '.txt', '.md']);
const AI_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
]);

function buildUploader({ subDir, allowedExtensions, allowedMimes }) {
  const destinationDir = path.join(env.uploadDir, subDir);
  ensureDirSync(destinationDir);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureDirSync(destinationDir);
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${uuidv4()}${ext}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = allowedMimes.has(file.mimetype) || file.mimetype === 'application/octet-stream';
    if (!allowedExtensions.has(ext) || !mimeOk) {
      return cb(
        new AppError(
          `Unsupported file type (${ext || file.mimetype}). Allowed extensions: ${Array.from(allowedExtensions).join(', ')}`,
          400
        )
      );
    }
    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: env.maxFileSizeMb * 1024 * 1024,
    },
  });
}

const uploadResourceMiddleware = buildUploader({
  subDir: 'resources',
  allowedExtensions: RESOURCE_EXTENSIONS,
  allowedMimes: RESOURCE_MIMES,
});

const uploadAiDocumentMiddleware = buildUploader({
  subDir: 'documents',
  allowedExtensions: AI_DOC_EXTENSIONS,
  allowedMimes: AI_DOC_MIMES,
});

module.exports = {
  uploadResourceMiddleware,
  uploadAiDocumentMiddleware,
};

