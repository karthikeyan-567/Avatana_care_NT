const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, toggleUserStatus, getDoctors, getDoctorPatients, assignDoctor } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', authorize('admin'), getAllUsers);
router.get('/doctors', getDoctors);
router.get('/doctor-patients/:id?', authorize('doctor', 'admin'), getDoctorPatients);
router.post('/assign-doctor', authorize('admin'), assignDoctor);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.patch('/:id/toggle-status', authorize('admin'), toggleUserStatus);

module.exports = router;
