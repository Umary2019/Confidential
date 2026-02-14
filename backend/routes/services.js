const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getCategories
} = require('../controllers/serviceController');

// Validation rules
const serviceValidation = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('category')
    .optional()
    .isIn(['printing', 'scanning', 'typing', 'design', 'internet', 'binding', 'lamination', 'photocopy', 'other'])
    .withMessage('Invalid category')
];

// Routes
router.get('/', protect, getServices);
router.get('/categories', protect, getCategories);
router.get('/:id', protect, getService);
router.post('/', protect, authorize('admin'), serviceValidation, validate, createService);
router.put('/:id', protect, authorize('admin'), serviceValidation, validate, updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;
