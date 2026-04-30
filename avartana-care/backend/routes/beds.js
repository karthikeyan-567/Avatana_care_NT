const express = require('express');
const router = express.Router();
const { getBeds, updateBed, createBed } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect);
router.get('/', getBeds);
router.post('/', authorize('admin'), createBed);
router.put('/:id', authorize('admin', 'doctor'), updateBed);
module.exports = router;
