const express = require('express');
const employeeController = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createEmployeeSchema,
  updateEmployeeSchema,
  listEmployeesSchema,
  employeeIdParamSchema,
} = require('../validators/employeeValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('admin'), validate(createEmployeeSchema), employeeController.createEmployee);
router.get('/', authorize('admin'), validate(listEmployeesSchema), employeeController.listEmployees);
router.get('/:id', validate(employeeIdParamSchema), employeeController.getEmployee);
router.put('/:id', authorize('admin'), validate(updateEmployeeSchema), employeeController.updateEmployee);
router.delete('/:id', authorize('admin'), validate(employeeIdParamSchema), employeeController.deleteEmployee);

module.exports = router;

