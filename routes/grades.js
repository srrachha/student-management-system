const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

const GRADE_POINTS = { 'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0 };

// GET all grades with student/course info
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const grades = db.prepare(`
      SELECT g.id, g.enrollment_id, g.grade, g.grade_point, g.recorded_at,
             s.name as student_name, s.id as student_id,
             c.name as course_name, c.code as course_code, c.credits
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY g.recorded_at DESC
    `).all();
    res.json(grades);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET grades for a specific student (with GPA)
router.get('/student/:studentId', (req, res) => {
  try {
    const db = getDB();
    const grades = db.prepare(`
      SELECT g.id, g.grade, g.grade_point, g.recorded_at,
             c.name as course_name, c.code as course_code, c.credits
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY g.recorded_at DESC
    `).all(req.params.studentId);

    // Calculate GPA
    let totalPoints = 0, totalCredits = 0;
    grades.forEach(g => {
      totalPoints += g.grade_point * g.credits;
      totalCredits += g.credits;
    });
    const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 'N/A';

    res.json({ grades, gpa, totalCredits });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST record a grade
router.post('/', (req, res) => {
  try {
    const { enrollment_id, grade } = req.body;
    if (!enrollment_id || !grade) {
      return res.status(400).json({ error: 'Enrollment ID and grade are required' });
    }
    if (!GRADE_POINTS.hasOwnProperty(grade)) {
      return res.status(400).json({ error: 'Grade must be one of: A, B, C, D, F' });
    }

    const db = getDB();
    const enrollment = db.prepare('SELECT id FROM enrollments WHERE id = ?').get(enrollment_id);
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });

    const grade_point = GRADE_POINTS[grade];
    const result = db.prepare(
      'INSERT INTO grades (enrollment_id, grade, grade_point) VALUES (?, ?, ?)'
    ).run(enrollment_id, grade, grade_point);

    const newGrade = db.prepare(`
      SELECT g.id, g.enrollment_id, g.grade, g.grade_point, g.recorded_at,
             s.name as student_name, c.name as course_name, c.code as course_code
      FROM grades g
      JOIN enrollments e ON g.enrollment_id = e.id
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      WHERE g.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(newGrade);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Grade already recorded for this enrollment. Use PUT to update.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT update a grade
router.put('/:id', (req, res) => {
  try {
    const { grade } = req.body;
    if (!grade || !GRADE_POINTS.hasOwnProperty(grade)) {
      return res.status(400).json({ error: 'Grade must be one of: A, B, C, D, F' });
    }
    const db = getDB();
    const existing = db.prepare('SELECT * FROM grades WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Grade record not found' });

    const grade_point = GRADE_POINTS[grade];
    db.prepare(
      'UPDATE grades SET grade = ?, grade_point = ?, recorded_at = datetime("now") WHERE id = ?'
    ).run(grade, grade_point, req.params.id);

    const updated = db.prepare('SELECT * FROM grades WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
