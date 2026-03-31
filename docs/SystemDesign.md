# System Design Document
## Student Management System
**Version:** 1.0  
**Date:** 2026-03-27

---

## 1. Architecture Overview

The system follows a **3-Tier Architecture** pattern:

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[Web Browser<br>HTML/CSS/JavaScript SPA]
    end
    subgraph "Application Layer"
        API[Express.js REST API Server]
        R1[/students routes/]
        R2[/courses routes/]
        R3[/grades routes/]
        R4[/attendance routes/]
        R5[/dashboard routes/]
        API --> R1
        API --> R2
        API --> R3
        API --> R4
        API --> R5
    end
    subgraph "Data Layer"
        DB[(SQLite Database<br>student_mgmt.db)]
    end
    UI -->|HTTP/REST| API
    R1 & R2 & R3 & R4 & R5 -->|SQL| DB
```

---

## 2. Component Diagram

```mermaid
graph LR
    subgraph "Frontend Components"
        Dashboard[Dashboard View]
        StudentList[Student List View]
        StudentForm[Student Form]
        CourseList[Course List View]
        CourseForm[Course Form]
        GradeView[Grade Management View]
        AttendanceView[Attendance View]
        Router[Client-Side Router]
    end

    subgraph "Backend Components"
        Server[Express Server]
        StudentAPI[Student Controller]
        CourseAPI[Course Controller]
        GradeAPI[Grade Controller]
        AttendanceAPI[Attendance Controller]
        DashboardAPI[Dashboard Controller]
        DBLayer[Database Layer]
    end

    Router --> Dashboard & StudentList & CourseList & GradeView & AttendanceView
    StudentList --> StudentForm
    CourseList --> CourseForm
    
    Dashboard -->|GET /api/dashboard| DashboardAPI
    StudentList -->|GET/POST /api/students| StudentAPI
    CourseList -->|GET/POST /api/courses| CourseAPI
    GradeView -->|GET/POST /api/grades| GradeAPI
    AttendanceView -->|GET/POST /api/attendance| AttendanceAPI
    
    StudentAPI & CourseAPI & GradeAPI & AttendanceAPI & DashboardAPI --> DBLayer
```

---

## 3. Database Schema

```mermaid
erDiagram
    STUDENTS {
        INTEGER id PK "Auto-increment"
        TEXT name "NOT NULL"
        TEXT email "UNIQUE"
        TEXT phone
        TEXT dob
        TEXT address
        TEXT created_at "DEFAULT CURRENT_TIMESTAMP"
    }
    COURSES {
        INTEGER id PK "Auto-increment"
        TEXT name "NOT NULL"
        TEXT code "UNIQUE"
        INTEGER credits "DEFAULT 3"
        TEXT description
        TEXT created_at "DEFAULT CURRENT_TIMESTAMP"
    }
    ENROLLMENTS {
        INTEGER id PK "Auto-increment"
        INTEGER student_id FK "NOT NULL"
        INTEGER course_id FK "NOT NULL"
        TEXT enrolled_at "DEFAULT CURRENT_TIMESTAMP"
    }
    GRADES {
        INTEGER id PK "Auto-increment"
        INTEGER enrollment_id FK "UNIQUE"
        TEXT grade "A/B/C/D/F"
        REAL grade_point "4.0 scale"
        TEXT recorded_at "DEFAULT CURRENT_TIMESTAMP"
    }
    ATTENDANCE {
        INTEGER id PK "Auto-increment"
        INTEGER enrollment_id FK "NOT NULL"
        TEXT date "NOT NULL"
        TEXT status "Present/Absent/Late"
        TEXT recorded_at "DEFAULT CURRENT_TIMESTAMP"
    }

    STUDENTS ||--o{ ENROLLMENTS : "has many"
    COURSES ||--o{ ENROLLMENTS : "has many"
    ENROLLMENTS ||--o| GRADES : "has one"
    ENROLLMENTS ||--o{ ATTENDANCE : "has many"
```

---

## 4. API Design

### REST Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/dashboard` | Get dashboard statistics |
| GET | `/api/students` | List all students |
| POST | `/api/students` | Create a student |
| GET | `/api/students/:id` | Get a student by ID |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/courses` | List all courses |
| POST | `/api/courses` | Create a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |
| GET | `/api/enrollments` | List enrollments |
| POST | `/api/enrollments` | Enroll student in course |
| DELETE | `/api/enrollments/:id` | Remove enrollment |
| GET | `/api/grades` | List all grades |
| POST | `/api/grades` | Record a grade |
| PUT | `/api/grades/:id` | Update a grade |
| GET | `/api/attendance` | List attendance records |
| POST | `/api/attendance` | Mark attendance |

---

## 5. Sequence Diagram – Add Student Flow

```mermaid
sequenceDiagram
    actor Admin
    participant UI as Web Browser
    participant API as Express Server
    participant DB as SQLite DB

    Admin->>UI: Fill student form & click "Add"
    UI->>API: POST /api/students {name, email, ...}
    API->>API: Validate input
    alt Valid Input
        API->>DB: INSERT INTO students (...)
        DB-->>API: Success (new id)
        API-->>UI: 201 {id, name, email, ...}
        UI-->>Admin: Show success & refresh list
    else Invalid Input
        API-->>UI: 400 {error: "validation message"}
        UI-->>Admin: Show error message
    end
```

---

## 6. Sequence Diagram – Grade Recording

```mermaid
sequenceDiagram
    actor Admin
    participant UI as Web Browser
    participant API as Express Server
    participant DB as SQLite DB

    Admin->>UI: Select student, course, grade
    UI->>API: POST /api/grades {enrollment_id, grade}
    API->>DB: Check enrollment exists
    DB-->>API: Enrollment found
    API->>API: Calculate grade_point from letter
    API->>DB: INSERT INTO grades (...)
    DB-->>API: Success
    API-->>UI: 201 {grade record}
    UI-->>Admin: Show confirmation
```

---

## 7. Folder Structure

```
student-management-system/
├── docs/                    # Documentation
│   ├── SRS.md              # Software Requirements Specification
│   ├── SystemDesign.md     # This document
│   ├── TestingReport.md    # Testing procedures & results
│   └── DeploymentPlan.md   # Deployment instructions
├── public/                  # Frontend (served as static files)
│   ├── index.html          # Main HTML page (SPA shell)
│   ├── style.css           # All CSS styles
│   └── app.js              # All client-side JavaScript
├── routes/                  # Backend API route handlers
│   ├── students.js         # /api/students endpoints
│   ├── courses.js          # /api/courses endpoints
│   ├── grades.js           # /api/grades endpoints
│   ├── attendance.js       # /api/attendance endpoints
│   └── dashboard.js        # /api/dashboard endpoints
├── tests/                   # Automated tests
│   ├── students.test.js    # Student API tests
│   └── courses.test.js     # Course API tests
├── server.js               # Main server entry point
├── db.js                   # Database initialization
├── package.json            # Node.js project config
├── .gitignore              # Git ignore rules
└── README.md               # Project overview
```

---

## 8. Scalability Considerations

| Aspect | Current (v1.0) | Future Scalability |
|--------|----------------|-------------------|
| Database | SQLite (file-based) | Migrate to PostgreSQL/MySQL |
| Auth | None | Add JWT-based authentication |
| Frontend | Vanilla JS SPA | Migrate to React/Vue |
| Caching | None | Add Redis caching layer |
| Deployment | Single instance | Docker + Load balancer |

---

## 9. Design Principles Applied

1. **Separation of Concerns** – Frontend, backend routes, and database are in separate files/layers
2. **RESTful API Design** – Consistent HTTP methods and URL patterns
3. **Modular Architecture** – Each feature (students, courses, etc.) has its own route file
4. **DRY (Don't Repeat Yourself)** – Shared database module, reusable UI components
5. **Graceful Error Handling** – Try-catch blocks with meaningful error messages
