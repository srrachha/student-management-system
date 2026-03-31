# Student Management System

A web-based application for managing student records, courses, enrollments, grades, and attendance.

## Features

- **Dashboard** — Real-time statistics, grade distribution chart, top students
- **Student Management** — Add, edit, delete, search students
- **Course Management** — Create and manage courses
- **Enrollment** — Enroll students in courses
- **Grade Recording** — Record & update grades; auto GPA calculation
- **Attendance Tracking** — Mark daily attendance with percentage calculation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | SQLite (better-sqlite3) |
| Frontend | HTML / CSS / Vanilla JS |
| Testing | Jest + Supertest |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
# http://localhost:3000
```

## Project Structure

```
student-management-system/
├── docs/                    # Documentation
│   ├── SRS.md              # Software Requirements Specification
│   ├── SystemDesign.md     # System Design & Architecture
│   ├── TestingReport.md    # Test Report & QA
│   └── DeploymentPlan.md   # Deployment Guide
├── public/                  # Frontend (static files)
│   ├── index.html          # Main HTML
│   ├── style.css           # Styles
│   └── app.js              # Client JavaScript
├── routes/                  # Backend API
│   ├── students.js
│   ├── courses.js
│   ├── enrollments.js
│   ├── grades.js
│   ├── attendance.js
│   └── dashboard.js
├── tests/                   # Automated tests
├── server.js               # Entry point
├── db.js                   # Database init
└── package.json
```

## Running Tests

```bash
npm test
```

## Deployment

See [docs/DeploymentPlan.md](docs/DeploymentPlan.md) for detailed instructions to deploy on **Render.com** (free).
