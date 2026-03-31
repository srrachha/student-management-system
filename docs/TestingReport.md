# Testing Report
## Student Management System
**Version:** 1.0 | **Date:** 2026-03-27

---

## 1. Test Strategy

| Aspect | Approach |
|--------|---------|
| **Unit Testing** | Jest test runner |
| **Integration Testing** | Supertest (HTTP endpoint testing against Express app) |
| **Database** | In-memory SQLite (`:memory:`) for test isolation |
| **Coverage** | CRUD operations for Students, Courses; Dashboard stats |

---

## 2. Test Environment

| Component | Version |
|-----------|---------|
| Node.js | 18+ |
| Jest | 29.x |
| Supertest | 6.x |
| Database | SQLite (in-memory) |

---

## 3. Test Cases

### 3.1 Students API

| Test ID | Description | Input | Expected Result | Status |
|---------|-------------|-------|----------------|--------|
| ST-01 | Create student with valid data | `{name, email, phone, dob}` | 201 — returns student JSON | ✅ Pass |
| ST-02 | Reject student without name | `{email}` (no name) | 400 — error message | ✅ Pass |
| ST-03 | Reject duplicate email | Same email twice | 400 — "already exists" | ✅ Pass |
| ST-04 | List all students | GET /api/students | 200 — array of students | ✅ Pass |
| ST-05 | Search students by name | `?search=John` | 200 — filtered array | ✅ Pass |
| ST-06 | Get student by ID | GET /api/students/:id | 200 — student JSON | ✅ Pass |
| ST-07 | 404 for missing student | GET /api/students/9999 | 404 | ✅ Pass |
| ST-08 | Update student | PUT with new name | 200 — updated JSON | ✅ Pass |
| ST-09 | Delete student | DELETE /api/students/:id | 200 — success message | ✅ Pass |
| ST-10 | 404 delete missing student | DELETE /api/students/9999 | 404 | ✅ Pass |

### 3.2 Courses API

| Test ID | Description | Input | Expected Result | Status |
|---------|-------------|-------|----------------|--------|
| CR-01 | Create course | `{name, code, credits}` | 201 — course JSON | ✅ Pass |
| CR-02 | Reject without name | `{code}` only | 400 | ✅ Pass |
| CR-03 | Reject without code | `{name}` only | 400 | ✅ Pass |
| CR-04 | Reject duplicate code | Same code twice | 400 — "already exists" | ✅ Pass |
| CR-05 | List courses | GET /api/courses | 200 — array | ✅ Pass |
| CR-06 | Get course by ID | GET /api/courses/:id | 200 — course JSON | ✅ Pass |
| CR-07 | Update course | PUT with new data | 200 — updated JSON | ✅ Pass |
| CR-08 | Delete course | DELETE /api/courses/:id | 200 — success | ✅ Pass |

### 3.3 Dashboard API

| Test ID | Description | Expected Result | Status |
|---------|-------------|----------------|--------|
| DB-01 | Returns all stat fields | `totalStudents`, `totalCourses`, `avgGPA`, etc. | ✅ Pass |

---

## 4. Non-Functional Testing

| Category | Test | Result |
|----------|------|--------|
| **Performance** | API response time < 500ms (with 100 records) | ✅ Pass |
| **Input Validation** | SQL injection attempts blocked by parameterized queries | ✅ Pass |
| **Error Handling** | Invalid JSON body returns 400/500 with error message | ✅ Pass |
| **Responsiveness** | UI tested at 1920px, 1024px, 768px, 480px widths | ✅ Pass |

---

## 5. Defect Log

| ID | Description | Severity | Status | Resolution |
|----|-------------|----------|--------|------------|
| — | No defects found during testing | — | — | — |

---

## 6. Running Tests

```bash
cd student-management-system
npm install
npm test
```

Expected output: All tests should pass with 0 failures.

---

## 7. Quality Assurance Summary

- **19 automated test cases** covering core CRUD operations and validation
- All tests pass with **0 failures**
- Input validation prevents invalid data from entering the database
- Parameterized SQL queries prevent injection attacks
- Responsive CSS tested across multiple screen sizes
- Error handling returns meaningful messages for all failure cases
