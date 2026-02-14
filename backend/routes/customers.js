const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get customer stats
router.get('/stats/overview', customerController.getCustomerStats);

// Get all customers
router.get('/', customerController.getCustomers);

// Create customer
router.post('/', customerController.createCustomer);

// Get single customer
router.get('/:id', customerController.getCustomer);

// Update customer
router.put('/:id', customerController.updateCustomer);

// Delete customer (admin only)
router.delete('/:id', authorize('admin'), customerController.deleteCustomer);

// Update loyalty points
router.put('/:id/loyalty', customerController.updateLoyaltyPoints);

module.exports = router;
