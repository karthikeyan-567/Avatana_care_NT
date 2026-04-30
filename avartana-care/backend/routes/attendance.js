// attendance.js
const express = require('express');
const r1 = express.Router();
const { getAttendance, markAttendance } = require('../controllers/mainController');
const { protect } = require('../middleware/auth');
r1.use(protect);
r1.get('/', getAttendance);
r1.post('/', markAttendance);
module.exports = r1;
