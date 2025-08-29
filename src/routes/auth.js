const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

function inferRoleFromUsername(username) {
  const lowered = String(username).toLowerCase();
  if (['nurse', 'doctor', 'surgeon', 'counsellor'].includes(lowered)) return lowered;
  return 'patient';
}

router.post(
  '/signup',
  [
    body('username').isLength({ min: 3 }),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('biodata.fullName').isLength({ min: 2 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const { username, email, password, biodata } = req.body;
      const existing = await User.findOne({ $or: [{ username }, { email }] });
      if (existing) return res.status(400).json({ error: 'User already exists' });
      const passwordHash = await bcrypt.hash(password, 10);
      const role = inferRoleFromUsername(username);
      const user = await User.create({ username, email, passwordHash, role, biodata });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
      res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
      res.json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          biodata: user.biodata,
        },
        token,
      });
    } catch (err) {
      res.status(500).json({ error: 'Signup failed' });
    }
  }
);

router.post('/login', [body('email').isEmail(), body('password').isLength({ min: 6 })], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        biodata: user.biodata,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

module.exports = router;


