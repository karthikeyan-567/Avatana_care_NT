const express = require('express');
const router = express.Router();
const { getAnalytics, getCenters, createCenter } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect);
router.get('/', authorize('admin'), getAnalytics);
router.get('/centers', getCenters);
router.post('/centers', authorize('admin'), createCenter);
module.exports = router;
