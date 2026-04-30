const express = require('express');
const router = express.Router();
const { getAppointments, createAppointment, updateAppointment, cancelAppointment, getUpcoming } = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getAppointments);
router.get('/upcoming', getUpcoming);
router.post('/', createAppointment);
router.put('/:id', updateAppointment);
router.patch('/:id/cancel', cancelAppointment);

module.exports = router;
