const express = require('express');
const { authRequired, canAccessUser } = require('../middleware/auth');
const pool = require('../db/pool');

const router = express.Router();

router.get('/posts', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      return res.status(400).json({ message: 'userId query param is required' });
    }

    if (!canAccessUser(userId, req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [rows] = await pool.query(
      `SELECT id, userId, title, body, createdAt, updatedAt
       FROM posts
       WHERE userId = ? AND isDeleted = false
       ORDER BY id DESC`,
      [userId]
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
});

router.get('/posts/:id', authRequired, async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ? AND isDeleted = false', [postId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.post('/posts', authRequired, async (req, res, next) => {
  try {
    const { userId, title, body } = req.body;
    if (!userId || !title || !body) {
      return res.status(400).json({ message: 'userId, title and body are required' });
    }

    if (!canAccessUser(Number(userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [result] = await pool.query(
      'INSERT INTO posts (userId, title, body, isDeleted) VALUES (?, ?, ?, false)',
      [Number(userId), title, body]
    );

    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put('/posts/:id', authRequired, async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ? AND isDeleted = false', [postId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const title = req.body.title ?? rows[0].title;
    const body = req.body.body ?? rows[0].body;

    await pool.query('UPDATE posts SET title = ?, body = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [
      title,
      body,
      postId,
    ]);

    const [updated] = await pool.query('SELECT * FROM posts WHERE id = ?', [postId]);
    return res.json(updated[0]);
  } catch (error) {
    return next(error);
  }
});

router.delete('/posts/:id', authRequired, async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ? AND isDeleted = false', [postId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await pool.query('UPDATE posts SET isDeleted = true, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [postId]);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
