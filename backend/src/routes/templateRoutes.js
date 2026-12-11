const express = require('express');
const templateController = require('../controllers/templateController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createTemplateSchema,
  updateTemplateSchema,
  applyTemplateSchema,
  templateIdParamSchema,
} = require('../validators/templateValidator');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.post('/', validate(createTemplateSchema), templateController.createTemplate);
router.get('/', templateController.listTemplates);
router.put('/:id', validate(updateTemplateSchema), templateController.updateTemplate);
router.delete('/:id', validate(templateIdParamSchema), templateController.deleteTemplate);
router.post('/:id/apply', validate(applyTemplateSchema), templateController.applyTemplateToEmployee);

module.exports = router;

