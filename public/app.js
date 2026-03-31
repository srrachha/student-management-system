/* ============================================================
   Student Management System — Client Application
   ============================================================ */

const API = '';  // same origin

// ── State ──
let currentPage = 'dashboard';

// ── DOM refs ──
const contentArea   = document.getElementById('content-area');
const pageTitle     = document.getElementById('page-title');
const modalOverlay  = document.getElementById('modal-overlay');
const modalTitle    = document.getElementById('modal-title');
const modalBody     = document.getElementById('modal-body');
const toastContainer = document.getElementById('toast-container');

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupModal();
  setupMobileMenu();
  setCurrentDate();
  navigate('dashboard');
});

// ── Navigation ──
function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const page = item.dataset.page;
      navigate(page);
      // close sidebar on mobile
      document.getElementById('sidebar').classList.remove('open');
    });
  });
}

function navigate(page) {
  currentPage = page;
  // Update active nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');

  const titles = {
    dashboard: 'Dashboard', students: 'Students', courses: 'Courses',
    enrollments: 'Enrollments', grades: 'Grades', attendance: 'Attendance'
  };
  pageTitle.textContent = titles[page] || page;

  // Render fresh content area with animation
  contentArea.style.animation = 'none';
  void contentArea.offsetWidth; // reflow
  contentArea.style.animation = 'fadeIn 0.35s ease';

  const renderers = {
    dashboard: renderDashboard, students: renderStudents, courses: renderCourses,
    enrollments: renderEnrollments, grades: renderGrades, attendance: renderAttendance
  };
  (renderers[page] || renderDashboard)();
}

// ── Mobile ──
function setupMobileMenu() {
  document.getElementById('menu-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

function setCurrentDate() {
  const d = new Date();
  document.getElementById('current-date').textContent =
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Modal ──
function setupModal() {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
}
function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalOverlay.classList.add('active');
}
function closeModal() {
  modalOverlay.classList.remove('active');
}

// ── Toast ──
function showToast(message, type = 'success') {
  const icons = { success: 'check_circle', error: 'error', info: 'info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="material-icons-round">${icons[type]}</span>${message}`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── API helpers ──
async function api(url, opts = {}) {
  try {
    const res = await fetch(API + url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    showToast(err.message, 'error');
    throw err;
  }
}

// ============================================================
//  DASHBOARD
// ============================================================
async function renderDashboard() {
  contentArea.innerHTML = '<p class="text-muted">Loading dashboard...</p>';
  try {
    const data = await api('/api/dashboard');

    contentArea.innerHTML = `
      <div class="stats-grid">
        ${statCard('people', 'purple', data.totalStudents, 'Total Students')}
        ${statCard('menu_book', 'blue', data.totalCourses, 'Total Courses')}
        ${statCard('how_to_reg', 'green', data.totalEnrollments, 'Enrollments')}
        ${statCard('grading', 'orange', data.avgGPA, 'Average GPA')}
        ${statCard('fact_check', 'red', data.avgAttendance !== 'N/A' ? data.avgAttendance + '%' : 'N/A', 'Avg Attendance')}
      </div>
      <div class="dashboard-grid">
        <div class="card">
          <h4><span class="material-icons-round">bar_chart</span> Grade Distribution</h4>
          <div class="grade-bar-chart" id="grade-chart"></div>
        </div>
        <div class="card">
          <h4><span class="material-icons-round">emoji_events</span> Top Students by GPA</h4>
          <div class="mini-list" id="top-students"></div>
        </div>
      </div>
    `;

    // Grade chart
    const chartEl = document.getElementById('grade-chart');
    const allGrades = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    data.gradeDistribution.forEach(g => { allGrades[g.grade] = g.count; });
    const maxCount = Math.max(...Object.values(allGrades), 1);
    chartEl.innerHTML = Object.entries(allGrades).map(([g, c]) =>
      `<div class="grade-bar">
        <span class="count">${c}</span>
        <div class="bar ${g.toLowerCase()}" style="height:${Math.max((c / maxCount) * 120, 4)}px"></div>
        <span class="label">${g}</span>
      </div>`
    ).join('');

    // Top students
    const topEl = document.getElementById('top-students');
    if (data.topStudents.length === 0) {
      topEl.innerHTML = '<p class="text-muted" style="text-align:center;padding:20px">No grades recorded yet</p>';
    } else {
      topEl.innerHTML = data.topStudents.map(s =>
        `<div class="mini-list-item">
          <div><div class="name">${esc(s.name)}</div></div>
          <span class="gpa-badge">${s.gpa}</span>
        </div>`
      ).join('');
    }
  } catch { contentArea.innerHTML = '<p class="text-muted">Failed to load dashboard.</p>'; }
}

function statCard(icon, color, value, label) {
  return `
    <div class="stat-card">
      <div class="stat-icon ${color}"><span class="material-icons-round">${icon}</span></div>
      <div class="stat-info"><h3>${value}</h3><p>${label}</p></div>
    </div>`;
}

// ============================================================
//  STUDENTS
// ============================================================
async function renderStudents() {
  contentArea.innerHTML = `
    <div class="section-header">
      <div class="search-bar">
        <span class="material-icons-round">search</span>
        <input type="text" id="student-search" placeholder="Search students...">
      </div>
      <button class="btn btn-primary" id="add-student-btn">
        <span class="material-icons-round">person_add</span> Add Student
      </button>
    </div>
    <div id="students-table"></div>`;

  document.getElementById('add-student-btn').addEventListener('click', () => openStudentForm());
  document.getElementById('student-search').addEventListener('input', debounce(loadStudents, 300));
  loadStudents();
}

async function loadStudents() {
  const search = document.getElementById('student-search')?.value || '';
  const el = document.getElementById('students-table');
  try {
    const students = await api(`/api/students?search=${encodeURIComponent(search)}`);
    if (students.length === 0) {
      el.innerHTML = emptyState('people', 'No students found', 'Add your first student to get started');
      return;
    }
    el.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead><tr>
            <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>DOB</th><th>Actions</th>
          </tr></thead>
          <tbody>${students.map(s => `
            <tr>
              <td><strong>#${s.id}</strong></td>
              <td style="color:var(--text-primary);font-weight:600">${esc(s.name)}</td>
              <td>${esc(s.email || '—')}</td>
              <td>${esc(s.phone || '—')}</td>
              <td>${s.dob || '—'}</td>
              <td class="actions-cell">
                <button class="btn-icon edit" onclick="openStudentForm(${s.id})" title="Edit">
                  <span class="material-icons-round">edit</span>
                </button>
                <button class="btn-icon delete" onclick="deleteStudent(${s.id})" title="Delete">
                  <span class="material-icons-round">delete</span>
                </button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch { el.innerHTML = '<p class="text-muted">Failed to load students.</p>'; }
}

function openStudentForm(id = null) {
  const title = id ? 'Edit Student' : 'Add Student';
  openModal(title, `
    <form id="student-form">
      <div class="form-group"><label>Full Name *</label><input id="sf-name" required></div>
      <div class="form-row">
        <div class="form-group"><label>Email</label><input id="sf-email" type="email"></div>
        <div class="form-group"><label>Phone</label><input id="sf-phone"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Date of Birth</label><input id="sf-dob" type="date"></div>
        <div class="form-group"><label>&nbsp;</label></div>
      </div>
      <div class="form-group"><label>Address</label><textarea id="sf-address" rows="2"></textarea></div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Add Student'}</button>
      </div>
    </form>
  `);

  if (id) {
    api(`/api/students/${id}`).then(s => {
      document.getElementById('sf-name').value = s.name;
      document.getElementById('sf-email').value = s.email || '';
      document.getElementById('sf-phone').value = s.phone || '';
      document.getElementById('sf-dob').value = s.dob || '';
      document.getElementById('sf-address').value = s.address || '';
    });
  }

  document.getElementById('student-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      name: document.getElementById('sf-name').value,
      email: document.getElementById('sf-email').value,
      phone: document.getElementById('sf-phone').value,
      dob: document.getElementById('sf-dob').value,
      address: document.getElementById('sf-address').value
    };
    try {
      if (id) { await api(`/api/students/${id}`, { method: 'PUT', body }); showToast('Student updated'); }
      else    { await api('/api/students', { method: 'POST', body }); showToast('Student added'); }
      closeModal();
      loadStudents();
    } catch {}
  });
}

async function deleteStudent(id) {
  if (!confirm('Delete this student? This will also remove their enrollments, grades, and attendance.')) return;
  try {
    await api(`/api/students/${id}`, { method: 'DELETE' });
    showToast('Student deleted');
    loadStudents();
  } catch {}
}

// ============================================================
//  COURSES
// ============================================================
async function renderCourses() {
  contentArea.innerHTML = `
    <div class="section-header">
      <h3></h3>
      <button class="btn btn-primary" id="add-course-btn">
        <span class="material-icons-round">add</span> Add Course
      </button>
    </div>
    <div id="courses-table"></div>`;
  document.getElementById('add-course-btn').addEventListener('click', () => openCourseForm());
  loadCourses();
}

async function loadCourses() {
  const el = document.getElementById('courses-table');
  try {
    const courses = await api('/api/courses');
    if (courses.length === 0) {
      el.innerHTML = emptyState('menu_book', 'No courses yet', 'Create your first course');
      return;
    }
    el.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Credits</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>${courses.map(c => `
            <tr>
              <td><strong>${esc(c.code)}</strong></td>
              <td style="color:var(--text-primary);font-weight:600">${esc(c.name)}</td>
              <td>${c.credits}</td>
              <td>${esc(c.description || '—')}</td>
              <td class="actions-cell">
                <button class="btn-icon edit" onclick="openCourseForm(${c.id})" title="Edit">
                  <span class="material-icons-round">edit</span></button>
                <button class="btn-icon delete" onclick="deleteCourse(${c.id})" title="Delete">
                  <span class="material-icons-round">delete</span></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch { el.innerHTML = '<p class="text-muted">Failed to load courses.</p>'; }
}

function openCourseForm(id = null) {
  openModal(id ? 'Edit Course' : 'Add Course', `
    <form id="course-form">
      <div class="form-row">
        <div class="form-group"><label>Course Name *</label><input id="cf-name" required></div>
        <div class="form-group"><label>Course Code *</label><input id="cf-code" required placeholder="e.g. CS101"></div>
      </div>
      <div class="form-group"><label>Credits</label><input id="cf-credits" type="number" min="1" max="10" value="3"></div>
      <div class="form-group"><label>Description</label><textarea id="cf-desc" rows="2"></textarea></div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Add Course'}</button>
      </div>
    </form>
  `);

  if (id) {
    api(`/api/courses/${id}`).then(c => {
      document.getElementById('cf-name').value = c.name;
      document.getElementById('cf-code').value = c.code;
      document.getElementById('cf-credits').value = c.credits;
      document.getElementById('cf-desc').value = c.description || '';
    });
  }

  document.getElementById('course-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      name: document.getElementById('cf-name').value,
      code: document.getElementById('cf-code').value,
      credits: parseInt(document.getElementById('cf-credits').value) || 3,
      description: document.getElementById('cf-desc').value
    };
    try {
      if (id) { await api(`/api/courses/${id}`, { method: 'PUT', body }); showToast('Course updated'); }
      else    { await api('/api/courses', { method: 'POST', body }); showToast('Course added'); }
      closeModal();
      loadCourses();
    } catch {}
  });
}

async function deleteCourse(id) {
  if (!confirm('Delete this course? This will also remove related enrollments and grades.')) return;
  try {
    await api(`/api/courses/${id}`, { method: 'DELETE' });
    showToast('Course deleted');
    loadCourses();
  } catch {}
}

// ============================================================
//  ENROLLMENTS
// ============================================================
async function renderEnrollments() {
  contentArea.innerHTML = `
    <div class="section-header">
      <h3></h3>
      <button class="btn btn-primary" id="add-enrollment-btn">
        <span class="material-icons-round">how_to_reg</span> Enroll Student
      </button>
    </div>
    <div id="enrollments-table"></div>`;
  document.getElementById('add-enrollment-btn').addEventListener('click', openEnrollmentForm);
  loadEnrollments();
}

async function loadEnrollments() {
  const el = document.getElementById('enrollments-table');
  try {
    const enrollments = await api('/api/enrollments');
    if (enrollments.length === 0) {
      el.innerHTML = emptyState('how_to_reg', 'No enrollments yet', 'Enroll a student in a course to get started');
      return;
    }
    el.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Code</th><th>Enrolled At</th><th>Actions</th></tr></thead>
          <tbody>${enrollments.map(e => `
            <tr>
              <td>#${e.id}</td>
              <td style="color:var(--text-primary);font-weight:600">${esc(e.student_name)}</td>
              <td>${esc(e.course_name)}</td>
              <td><strong>${esc(e.course_code)}</strong></td>
              <td>${new Date(e.enrolled_at).toLocaleDateString()}</td>
              <td>
                <button class="btn-icon delete" onclick="deleteEnrollment(${e.id})" title="Remove">
                  <span class="material-icons-round">person_remove</span></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch { el.innerHTML = '<p class="text-muted">Failed to load enrollments.</p>'; }
}

async function openEnrollmentForm() {
  const [students, courses] = await Promise.all([api('/api/students'), api('/api/courses')]);
  if (students.length === 0 || courses.length === 0) {
    showToast('Add students and courses first before enrolling', 'info');
    return;
  }
  openModal('Enroll Student in Course', `
    <form id="enrollment-form">
      <div class="form-group">
        <label>Student *</label>
        <select id="ef-student" required>
          <option value="">Select a student</option>
          ${students.map(s => `<option value="${s.id}">${esc(s.name)} (#${s.id})</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Course *</label>
        <select id="ef-course" required>
          <option value="">Select a course</option>
          ${courses.map(c => `<option value="${c.id}">${esc(c.name)} (${esc(c.code)})</option>`).join('')}
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Enroll</button>
      </div>
    </form>
  `);

  document.getElementById('enrollment-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      student_id: parseInt(document.getElementById('ef-student').value),
      course_id: parseInt(document.getElementById('ef-course').value)
    };
    try {
      await api('/api/enrollments', { method: 'POST', body });
      showToast('Student enrolled');
      closeModal();
      loadEnrollments();
    } catch {}
  });
}

async function deleteEnrollment(id) {
  if (!confirm('Remove this enrollment? Related grades and attendance will also be removed.')) return;
  try {
    await api(`/api/enrollments/${id}`, { method: 'DELETE' });
    showToast('Enrollment removed');
    loadEnrollments();
  } catch {}
}

// ============================================================
//  GRADES
// ============================================================
async function renderGrades() {
  contentArea.innerHTML = `
    <div class="section-header">
      <h3></h3>
      <button class="btn btn-primary" id="add-grade-btn">
        <span class="material-icons-round">grading</span> Record Grade
      </button>
    </div>
    <div id="grades-table"></div>`;
  document.getElementById('add-grade-btn').addEventListener('click', openGradeForm);
  loadGrades();
}

async function loadGrades() {
  const el = document.getElementById('grades-table');
  try {
    const grades = await api('/api/grades');
    if (grades.length === 0) {
      el.innerHTML = emptyState('grading', 'No grades recorded', 'Record a grade for enrolled students');
      return;
    }
    el.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Student</th><th>Course</th><th>Code</th><th>Grade</th><th>Points</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>${grades.map(g => `
            <tr>
              <td style="color:var(--text-primary);font-weight:600">${esc(g.student_name)}</td>
              <td>${esc(g.course_name)}</td>
              <td><strong>${esc(g.course_code)}</strong></td>
              <td><span class="badge grade-${g.grade.toLowerCase()}">${g.grade}</span></td>
              <td>${g.grade_point.toFixed(1)}</td>
              <td>${new Date(g.recorded_at).toLocaleDateString()}</td>
              <td>
                <button class="btn-icon edit" onclick="openGradeEditForm(${g.id}, '${g.grade}')" title="Edit">
                  <span class="material-icons-round">edit</span></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch { el.innerHTML = '<p class="text-muted">Failed to load grades.</p>'; }
}

async function openGradeForm() {
  const enrollments = await api('/api/enrollments');
  if (enrollments.length === 0) {
    showToast('Enroll students in courses first', 'info');
    return;
  }
  openModal('Record Grade', `
    <form id="grade-form">
      <div class="form-group">
        <label>Enrollment *</label>
        <select id="gf-enrollment" required>
          <option value="">Select enrollment</option>
          ${enrollments.map(e => `<option value="${e.id}">${esc(e.student_name)} → ${esc(e.course_name)} (${esc(e.course_code)})</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Grade *</label>
        <select id="gf-grade" required>
          <option value="">Select grade</option>
          <option value="A">A (4.0)</option>
          <option value="B">B (3.0)</option>
          <option value="C">C (2.0)</option>
          <option value="D">D (1.0)</option>
          <option value="F">F (0.0)</option>
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Grade</button>
      </div>
    </form>
  `);

  document.getElementById('grade-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      enrollment_id: parseInt(document.getElementById('gf-enrollment').value),
      grade: document.getElementById('gf-grade').value
    };
    try {
      await api('/api/grades', { method: 'POST', body });
      showToast('Grade recorded');
      closeModal();
      loadGrades();
    } catch {}
  });
}

function openGradeEditForm(id, currentGrade) {
  openModal('Edit Grade', `
    <form id="grade-edit-form">
      <div class="form-group">
        <label>Grade *</label>
        <select id="ge-grade" required>
          ${['A','B','C','D','F'].map(g => `<option value="${g}" ${g === currentGrade ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Update</button>
      </div>
    </form>
  `);

  document.getElementById('grade-edit-form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api(`/api/grades/${id}`, { method: 'PUT', body: { grade: document.getElementById('ge-grade').value } });
      showToast('Grade updated');
      closeModal();
      loadGrades();
    } catch {}
  });
}

// ============================================================
//  ATTENDANCE
// ============================================================
async function renderAttendance() {
  contentArea.innerHTML = `
    <div class="section-header">
      <h3></h3>
      <button class="btn btn-primary" id="add-attendance-btn">
        <span class="material-icons-round">fact_check</span> Mark Attendance
      </button>
    </div>
    <div id="attendance-table"></div>`;
  document.getElementById('add-attendance-btn').addEventListener('click', openAttendanceForm);
  loadAttendance();
}

async function loadAttendance() {
  const el = document.getElementById('attendance-table');
  try {
    const records = await api('/api/attendance');
    if (records.length === 0) {
      el.innerHTML = emptyState('fact_check', 'No attendance records', 'Mark attendance for enrolled students');
      return;
    }
    el.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${records.map(r => `
            <tr>
              <td><strong>${r.date}</strong></td>
              <td style="color:var(--text-primary);font-weight:600">${esc(r.student_name)}</td>
              <td>${esc(r.course_name)} (${esc(r.course_code)})</td>
              <td><span class="badge ${r.status.toLowerCase()}">${r.status}</span></td>
              <td>
                <button class="btn-icon delete" onclick="deleteAttendance(${r.id})" title="Delete">
                  <span class="material-icons-round">delete</span></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch { el.innerHTML = '<p class="text-muted">Failed to load attendance.</p>'; }
}

async function openAttendanceForm() {
  const enrollments = await api('/api/enrollments');
  if (enrollments.length === 0) {
    showToast('Enroll students in courses first', 'info');
    return;
  }
  const today = new Date().toISOString().split('T')[0];
  openModal('Mark Attendance', `
    <form id="attendance-form">
      <div class="form-group">
        <label>Enrollment *</label>
        <select id="af-enrollment" required>
          <option value="">Select enrollment</option>
          ${enrollments.map(e => `<option value="${e.id}">${esc(e.student_name)} → ${esc(e.course_name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Date *</label><input id="af-date" type="date" value="${today}" required></div>
        <div class="form-group">
          <label>Status *</label>
          <select id="af-status" required>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
          </select>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Save</button>
      </div>
    </form>
  `);

  document.getElementById('attendance-form').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
      enrollment_id: parseInt(document.getElementById('af-enrollment').value),
      date: document.getElementById('af-date').value,
      status: document.getElementById('af-status').value
    };
    try {
      await api('/api/attendance', { method: 'POST', body });
      showToast('Attendance marked');
      closeModal();
      loadAttendance();
    } catch {}
  });
}

async function deleteAttendance(id) {
  if (!confirm('Delete this attendance record?')) return;
  try {
    await api(`/api/attendance/${id}`, { method: 'DELETE' });
    showToast('Attendance deleted');
    loadAttendance();
  } catch {}
}

// ============================================================
//  UTILITIES
// ============================================================
function esc(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function emptyState(icon, title, subtitle) {
  return `<div class="empty-state">
    <span class="material-icons-round">${icon}</span>
    <h4>${title}</h4><p>${subtitle}</p>
  </div>`;
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
