const express = require('express');
const { authRequired, canAccessUser } = require('../middleware/auth');
const pool = require('../db/pool');

const router = express.Router();

router.get('/todos', authRequired, async (req, res, next) => {
  try {
    const { userId, completed, search, sort = 'ASC' } = req.query;
    if (!userId) {
      return res.status(400).json({ message: 'userId query param is required' });
    }

    if (!canAccessUser(Number(userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const where = ['userId = ?', 'isDeleted = false'];
    const params = [Number(userId)];

    if (completed === 'true' || completed === 'false') {
      where.push('completed = ?');
      params.push(completed === 'true');
    }

    if (search) {
      where.push('title LIKE ?');
      params.push(`%${search}%`);
    }

    const sortDirection = String(sort).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const [rows] = await pool.query(
      `SELECT id, userId, title, completed, createdAt, updatedAt
       FROM todos
       WHERE ${where.join(' AND ')}
       ORDER BY id ${sortDirection}`,
      params
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
});

router.post('/todos', authRequired, async (req, res, next) => {
  try {
    const { userId, title } = req.body;
    if (!title || !userId) {
      return res.status(400).json({ message: 'userId and title are required' });
    }

    if (!canAccessUser(Number(userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [result] = await pool.query(
      'INSERT INTO todos (userId, title, completed, isDeleted) VALUES (?, ?, false, false)',
      [Number(userId), title]
    );

    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put('/todos/:id', authRequired, async (req, res, next) => {
  try {
    const todoId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ? AND isDeleted = false', [todoId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const title = req.body.title ?? rows[0].title;
    const completed = typeof req.body.completed === 'boolean' ? req.body.completed : rows[0].completed;

    await pool.query(
      'UPDATE todos SET title = ?, completed = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [title, completed, todoId]
    );

    const [updated] = await pool.query('SELECT * FROM todos WHERE id = ?', [todoId]);
    return res.json(updated[0]);
  } catch (error) {
    return next(error);
  }
});

router.delete('/todos/:id', authRequired, async (req, res, next) => {
  try {
    const todoId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ? AND isDeleted = false', [todoId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (!canAccessUser(Number(rows[0].userId), req.user)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await pool.query('UPDATE todos SET isDeleted = true, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [todoId]);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
