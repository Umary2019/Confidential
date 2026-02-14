const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get low stock items
router.get('/low-stock', inventoryController.getLowStockItems);

// Get all inventory
router.get('/', inventoryController.getInventory);

// Create inventory item
router.post('/', inventoryController.createInventoryItem);

// Get single inventory item
router.get('/:id', inventoryController.getInventoryItem);

// Update inventory item
router.put('/:id', inventoryController.updateInventoryItem);

// Adjust stock
router.put('/:id/adjust-stock', inventoryController.adjustStock);

// Delete inventory item (admin only)
router.delete('/:id', authorize('admin'), inventoryController.deleteInventoryItem);

module.exports = router;
