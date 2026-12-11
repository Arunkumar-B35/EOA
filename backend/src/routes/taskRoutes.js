const express = require('express');
const taskController = require('../controllers/taskController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  listTasksSchema,
  taskIdParamSchema,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('admin'), validate(createTaskSchema), taskController.createTask);
router.get('/', validate(listTasksSchema), taskController.listTasks);
router.get('/:id', validate(taskIdParamSchema), taskController.getTask);
router.put('/:id', authorize('admin'), validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', authorize('admin'), validate(taskIdParamSchema), taskController.deleteTask);
router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateTaskStatus);

module.exports = router;

