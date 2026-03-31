const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// GET all attendance records
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const records = db.prepare(`
      SELECT a.id, a.enrollment_id, a.date, a.status, a.recorded_at,
             s.name as student_name, s.id as student_id,
             c.name as course_name, c.code as course_code
      FROM attendance a
      JOIN enrollments e ON a.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY a.date DESC, s.name ASC
    `).all();
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET attendance for a specific enrollment
router.get('/enrollment/:enrollmentId', (req, res) => {
  try {
    const db = getDB();
    const records = db.prepare(`
      SELECT a.id, a.date, a.status, a.recorded_at
      FROM attendance a
      WHERE a.enrollment_id = ?
      ORDER BY a.date DESC
    `).all(req.params.enrollmentId);

    const total = records.length;
    const present = records.filter(r => r.status === 'Present' || r.status === 'Late').length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 'N/A';

    res.json({ records, total, present, percentage });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST mark attendance
router.post('/', (req, res) => {
  try {
    const { enrollment_id, date, status } = req.body;
    if (!enrollment_id || !date || !status) {
      return res.status(400).json({ error: 'Enrollment ID, date, and status are required' });
    }
    if (!['Present', 'Absent', 'Late'].includes(status)) {
      return res.status(400).json({ error: 'Status must be Present, Absent, or Late' });
    }

    const db = getDB();
    const enrollment = db.prepare('SELECT id FROM enrollments WHERE id = ?').get(enrollment_id);
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });

    const result = db.prepare(
      'INSERT INTO attendance (enrollment_id, date, status) VALUES (?, ?, ?)'
    ).run(enrollment_id, date, status);

    const record = db.prepare(`
      SELECT a.id, a.enrollment_id, a.date, a.status, a.recorded_at,
             s.name as student_name, c.name as course_name, c.code as course_code
      FROM attendance a
      JOIN enrollments e ON a.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      WHERE a.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(record);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Attendance already marked for this enrollment on this date' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE attendance record
router.delete('/:id', (req, res) => {
  try {
    const db = getDB();
    const existing = db.prepare('SELECT * FROM attendance WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Attendance record not found' });
    db.prepare('DELETE FROM attendance WHERE id = ?').run(req.params.id);
    res.json({ message: 'Attendance record deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
