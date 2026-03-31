const express = require('express');
const router = express.Router();
const { getDB } = require('../db');

// GET dashboard statistics
router.get('/', (req, res) => {
  try {
    const db = getDB();

    const totalStudents = db.prepare('SELECT COUNT(*) as count FROM students').get().count;
    const totalCourses = db.prepare('SELECT COUNT(*) as count FROM courses').get().count;
    const totalEnrollments = db.prepare('SELECT COUNT(*) as count FROM enrollments').get().count;

    // Average GPA
    const avgGPA = db.prepare(`
      SELECT AVG(g.grade_point) as avg_gpa
      FROM grades g
    `).get().avg_gpa;

    // Average Attendance
    const attendanceStats = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status IN ('Present','Late') THEN 1 ELSE 0 END) as present
      FROM attendance
    `).get();
    const avgAttendance = attendanceStats.total > 0
      ? ((attendanceStats.present / attendanceStats.total) * 100).toFixed(1)
      : null;

    // Recent students
    const recentStudents = db.prepare(
      'SELECT id, name, email, created_at FROM students ORDER BY created_at DESC LIMIT 5'
    ).all();

    // Grade distribution
    const gradeDistribution = db.prepare(`
      SELECT grade, COUNT(*) as count FROM grades GROUP BY grade ORDER BY grade
    `).all();

    // Top students by GPA
    const topStudents = db.prepare(`
      SELECT s.id, s.name,
             ROUND(SUM(g.grade_point * c.credits) / SUM(c.credits), 2) as gpa
      FROM students s
      JOIN enrollments e ON s.id = e.student_id
      JOIN grades g ON e.id = g.enrollment_id
      JOIN courses c ON e.course_id = c.id
      GROUP BY s.id
      ORDER BY gpa DESC
      LIMIT 5
    `).all();

    res.json({
      totalStudents,
      totalCourses,
      totalEnrollments,
      avgGPA: avgGPA ? avgGPA.toFixed(2) : 'N/A',
      avgAttendance: avgAttendance || 'N/A',
      recentStudents,
      gradeDistribution,
      topStudents
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
