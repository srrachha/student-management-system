const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// GET all courses
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const courses = db.prepare('SELECT * FROM courses ORDER BY created_at DESC').all();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single course
router.get('/:id', (req, res) => {
  try {
    const db = getDB();
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create course
router.post('/', (req, res) => {
  try {
    const { name, code, credits, description } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Course name is required' });
    if (!code || !code.trim()) return res.status(400).json({ error: 'Course code is required' });

    const db = getDB();
    const result = db.prepare(
      'INSERT INTO courses (name, code, credits, description) VALUES (?, ?, ?, ?)'
    ).run(name.trim(), code.trim().toUpperCase(), credits || 3, description?.trim() || null);

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(course);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A course with this code already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT update course
router.put('/:id', (req, res) => {
  try {
    const { name, code, credits, description } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Course name is required' });
    if (!code || !code.trim()) return res.status(400).json({ error: 'Course code is required' });

    const db = getDB();
    const existing = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Course not found' });

    db.prepare(
      'UPDATE courses SET name = ?, code = ?, credits = ?, description = ? WHERE id = ?'
    ).run(name.trim(), code.trim().toUpperCase(), credits || 3, description?.trim() || null, req.params.id);

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    res.json(course);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A course with this code already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE course
router.delete('/:id', (req, res) => {
  try {
    const db = getDB();
    const existing = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Course not found' });
    db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
