const express = require('express');
const router = express.Router();
const { getPrescriptions, createPrescription, updatePrescription } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getPrescriptions);
router.post('/', authorize('doctor', 'admin'), createPrescription);
router.put('/:id', authorize('doctor', 'admin'), updatePrescription);
module.exports = router;
