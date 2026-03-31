const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// GET all enrollments with student and course names
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const enrollments = db.prepare(`
      SELECT e.id, e.student_id, e.course_id, e.enrolled_at,
             s.name as student_name, c.name as course_name, c.code as course_code
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY e.enrolled_at DESC
    `).all();
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET enrollments for a specific student
router.get('/student/:studentId', (req, res) => {
  try {
    const db = getDB();
    const enrollments = db.prepare(`
      SELECT e.id, e.course_id, e.enrolled_at,
             c.name as course_name, c.code as course_code, c.credits
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY e.enrolled_at DESC
    `).all(req.params.studentId);
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create enrollment
router.post('/', (req, res) => {
  try {
    const { student_id, course_id } = req.body;
    if (!student_id || !course_id) {
      return res.status(400).json({ error: 'Student ID and Course ID are required' });
    }
    const db = getDB();

    // Check student exists
    const student = db.prepare('SELECT id FROM students WHERE id = ?').get(student_id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    // Check course exists
    const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(course_id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const result = db.prepare(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)'
    ).run(student_id, course_id);

    const enrollment = db.prepare(`
      SELECT e.id, e.student_id, e.course_id, e.enrolled_at,
             s.name as student_name, c.name as course_name, c.code as course_code
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      WHERE e.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(enrollment);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Student is already enrolled in this course' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE enrollment
router.delete('/:id', (req, res) => {
  try {
    const db = getDB();
    const existing = db.prepare('SELECT * FROM enrollments WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Enrollment not found' });
    db.prepare('DELETE FROM enrollments WHERE id = ?').run(req.params.id);
    res.json({ message: 'Enrollment removed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
