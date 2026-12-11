const express = require('express');
const resourceController = require('../controllers/resourceController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadResourceMiddleware } = require('../middleware/upload');
const { createResourceSchema, resourceIdParamSchema } = require('../validators/resourceValidator');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('admin'),
  uploadResourceMiddleware.single('file'),
  validate(createResourceSchema),
  resourceController.uploadResource
);
router.get('/', resourceController.listResources);
router.get('/:id', validate(resourceIdParamSchema), resourceController.getResource);
router.get('/:id/download', validate(resourceIdParamSchema), resourceController.downloadResource);
router.delete('/:id', authorize('admin'), validate(resourceIdParamSchema), resourceController.deleteResource);

module.exports = router;

