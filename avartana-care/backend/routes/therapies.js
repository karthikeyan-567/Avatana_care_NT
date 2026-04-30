// routes/therapies.js
const express = require('express');
const r1 = express.Router();
const { Therapy } = require('../models/index');
const { protect, authorize } = require('../middleware/auth');

r1.use(protect);
r1.get('/', async (req, res) => {
  const therapies = await Therapy.find({ isActive: true });
  res.json({ success: true, therapies });
});
r1.post('/', authorize('admin', 'doctor'), async (req, res) => {
  const therapy = await Therapy.create(req.body);
  res.status(201).json({ success: true, therapy });
});
r1.put('/:id', authorize('admin'), async (req, res) => {
  const therapy = await Therapy.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, therapy });
});

module.exports = r1;
