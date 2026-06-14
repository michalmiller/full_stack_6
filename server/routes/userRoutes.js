const express = require('express');
const { authRequired, canAccessUser } = require('../middleware/auth');
const pool = require('../db/pool');

const router = express.Router();

router.get('/users/:id', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    if (!canAccessUser(userId, req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [rows] = await pool.query(
      'SELECT id, name, username, email, phone, address, createdAt FROM users WHERE id = ?',
      [userId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put('/users/:id', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    if (!canAccessUser(userId, req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { name, email, phone, address } = req.body;
    await pool.query(
      'UPDATE users SET name = ?, email = ?, phone = ?, address = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [name, email, phone || null, address || null, userId]
    );

    const [rows] = await pool.query(
      'SELECT id, name, username, email, phone, address, createdAt, updatedAt FROM users WHERE id = ?',
      [userId]
    );

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
