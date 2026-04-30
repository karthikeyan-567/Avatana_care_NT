const express = require('express');
const router = express.Router();
const { getAIRecommendations } = require('../controllers/mainController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.post('/recommend', getAIRecommendations);
module.exports = router;
