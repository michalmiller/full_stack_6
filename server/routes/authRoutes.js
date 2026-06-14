const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('name is required'),
    body('username').trim().notEmpty().withMessage('username is required'),
    body('email').isEmail().withMessage('valid email is required'),
    body('phone').optional().trim(),
    body('password').isLength({ min: 6 }).withMessage('password must be at least 6 characters'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, username, email, phone, address, password } = req.body;

      const [userExists] = await pool.query(
        'SELECT id FROM users WHERE username = ? OR email = ?',
        [username, email]
      );

      if (userExists.length) {
        return res.status(409).json({ message: 'Username or email already exists' });
      }

      const [userResult] = await pool.query(
        'INSERT INTO users (name, username, email, phone, address) VALUES (?, ?, ?, ?, ?)',
        [name, username, email, phone || null, address || null]
      );

      const passwordHash = await bcrypt.hash(password, 10);
      await pool.query(
        'INSERT INTO auth (userId, passwordHash, isBlocked, role) VALUES (?, ?, false, ?)',
        [userResult.insertId, passwordHash, 'user']
      );

      return res.status(201).json({ message: 'Registered successfully' });
    } catch (error) {
      return next(error);
    }
  }
);

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'username and password are required' });
    }

    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.username, u.email, u.phone, u.address,
              a.passwordHash, a.isBlocked, a.role
       FROM users u
       INNER JOIN auth a ON a.userId = u.id
       WHERE u.username = ?`,
      [username]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'שם משתמש או סיסמה שגויים' });
    }

    const userRow = rows[0];
    if (userRow.isBlocked) {
      return res.status(403).json({ message: 'המשתמש חסום, פנה למנהל' });
    }

    const isValidPassword = await bcrypt.compare(password, userRow.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'שם משתמש או סיסמה שגויים' });
    }

    const token = jwt.sign(
      { id: userRow.id, username: userRow.username, role: userRow.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '12h' }
    );

    const user = {
      id: userRow.id,
      name: userRow.name,
      username: userRow.username,
      email: userRow.email,
      phone: userRow.phone,
      address: userRow.address,
      role: userRow.role,
    };

    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
