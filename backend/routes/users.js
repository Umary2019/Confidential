const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserStats
} = require('../controllers/userController');

// All routes require admin access
router.use(protect);
router.use(authorize('admin'));

// Routes
router.get('/', getUsers);
router.get('/:id', getUser);
router.get('/stats/:id', getUserStats);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
