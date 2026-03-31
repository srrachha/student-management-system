const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// GET all students
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const search = req.query.search;
    let students;
    if (search) {
      students = db.prepare(
        `SELECT * FROM students WHERE name LIKE ? OR email LIKE ? ORDER BY created_at DESC`
      ).all(`%${search}%`, `%${search}%`);
    } else {
      students = db.prepare('SELECT * FROM students ORDER BY created_at DESC').all();
    }
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single student
router.get('/:id', (req, res) => {
  try {
    const db = getDB();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create student
router.post('/', (req, res) => {
  try {
    const { name, email, phone, dob, address } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Student name is required' });
    }
    const db = getDB();
    const result = db.prepare(
      'INSERT INTO students (name, email, phone, dob, address) VALUES (?, ?, ?, ?, ?)'
    ).run(name.trim(), email?.trim() || null, phone?.trim() || null, dob || null, address?.trim() || null);
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(student);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A student with this email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT update student
router.put('/:id', (req, res) => {
  try {
    const { name, email, phone, dob, address } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Student name is required' });
    }
    const db = getDB();
    const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Student not found' });

    db.prepare(
      'UPDATE students SET name = ?, email = ?, phone = ?, dob = ?, address = ? WHERE id = ?'
    ).run(name.trim(), email?.trim() || null, phone?.trim() || null, dob || null, address?.trim() || null, req.params.id);

    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    res.json(student);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A student with this email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE student
router.delete('/:id', (req, res) => {
  try {
    const db = getDB();
    const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Student not found' });
    db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
