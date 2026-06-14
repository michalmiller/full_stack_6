const express = require('express');
const pool = require('../db/pool');
const { authRequired, canAccessUser } = require('../middleware/auth');

const router = express.Router();

router.get('/comments', authRequired, async (req, res, next) => {
  try {
    const postId = Number(req.query.postId);
    if (!postId) {
      return res.status(400).json({ message: 'postId query param is required' });
    }

    const [posts] = await pool.query('SELECT userId FROM posts WHERE id = ? AND isDeleted = false', [postId]);
    if (!posts.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!canAccessUser(Number(posts[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [rows] = await pool.query(
      `SELECT id, postId, userId, name, email, body, createdAt, updatedAt
       FROM comments
       WHERE postId = ? AND isDeleted = false
       ORDER BY id ASC`,
      [postId]
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
});

router.post('/comments', authRequired, async (req, res, next) => {
  try {
    const { postId, body } = req.body;
    if (!postId || !body) {
      return res.status(400).json({ message: 'postId and body are required' });
    }

    const [posts] = await pool.query('SELECT userId FROM posts WHERE id = ? AND isDeleted = false', [Number(postId)]);
    if (!posts.length) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!canAccessUser(Number(posts[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [users] = await pool.query('SELECT name, email FROM users WHERE id = ?', [req.user.id]);
    const currentUser = users[0];

    const [result] = await pool.query(
      'INSERT INTO comments (postId, userId, name, email, body, isDeleted) VALUES (?, ?, ?, ?, ?, false)',
      [Number(postId), req.user.id, currentUser.name, currentUser.email, body]
    );

    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put('/comments/:id', authRequired, async (req, res, next) => {
  try {
    const commentId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ? AND isDeleted = false', [commentId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const nextBody = req.body.body ?? rows[0].body;
    await pool.query('UPDATE comments SET body = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [
      nextBody,
      commentId,
    ]);

    const [updated] = await pool.query('SELECT * FROM comments WHERE id = ?', [commentId]);
    return res.json(updated[0]);
  } catch (error) {
    return next(error);
  }
});

router.delete('/comments/:id', authRequired, async (req, res, next) => {
  try {
    const commentId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ? AND isDeleted = false', [commentId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await pool.query('UPDATE comments SET isDeleted = true, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [commentId]);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
