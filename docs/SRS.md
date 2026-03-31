# Software Requirements Specification (SRS)
## Student Management System
**Version:** 1.0  
**Date:** 2026-03-27  
**Author:** Project Team

---

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for a **Student Management System (SMS)** — a web-based application that enables educational institutions to manage student records, course enrollments, grades, and attendance efficiently.

### 1.2 Scope
The SMS provides:
- Student registration and profile management
- Course creation and enrollment
- Grade recording and GPA calculation
- Attendance tracking
- Dashboard with real-time analytics

### 1.3 Definitions & Acronyms
| Term | Definition |
|------|-----------|
| SMS | Student Management System |
| CRUD | Create, Read, Update, Delete |
| SPA | Single Page Application |
| API | Application Programming Interface |
| GPA | Grade Point Average |

### 1.4 References
- IEEE 830-1998 (SRS Standard)
- Node.js Documentation
- SQLite Documentation

---

## 2. Overall Description

### 2.1 Product Perspective
The SMS is a standalone web application using a 3-tier architecture:

```mermaid
graph TB
    subgraph "Client Tier"
        A[Web Browser<br>HTML/CSS/JS]
    end
    subgraph "Application Tier"
        B[Express.js Server<br>REST API]
    end
    subgraph "Data Tier"
        C[(SQLite Database)]
    end
    A -->|HTTP Requests| B
    B -->|SQL Queries| C
    C -->|Results| B
    B -->|JSON Responses| A
```

### 2.2 Product Features Summary
1. **Student Management** – Add, edit, delete, search student records
2. **Course Management** – Create and manage courses
3. **Enrollment** – Enroll students in courses
4. **Grades** – Record and compute grades/GPA
5. **Attendance** – Mark and track attendance
6. **Dashboard** – Visual statistics and analytics

### 2.3 User Classes
| User Class | Description |
|-----------|-------------|
| Administrator | Full access — manages students, courses, grades, attendance |
| Viewer | Read-only access to view records and reports |

### 2.4 Operating Environment
- **Server:** Node.js 18+ on any OS (Linux, Windows, macOS)
- **Client:** Any modern web browser (Chrome, Firefox, Edge, Safari)
- **Database:** SQLite (file-based, zero-config)

### 2.5 Constraints
- Single-user system (no authentication in v1.0)
- SQLite limits concurrent writes (acceptable for small-to-medium institutions)

---

## 3. Functional Requirements

### 3.1 Use Case Diagram

```mermaid
graph LR
    Admin((Administrator))
    
    Admin --> UC1[Add Student]
    Admin --> UC2[Edit Student]
    Admin --> UC3[Delete Student]
    Admin --> UC4[View Students]
    Admin --> UC5[Add Course]
    Admin --> UC6[Enroll Student<br>in Course]
    Admin --> UC7[Record Grade]
    Admin --> UC8[Mark Attendance]
    Admin --> UC9[View Dashboard]
    Admin --> UC10[Search Records]
```

### 3.2 Student Management

| ID | Requirement | Priority |
|----|------------|----------|
| FR-01 | System shall allow adding a new student with name, email, phone, date of birth, address | High |
| FR-02 | System shall display a list of all students with search and filter | High |
| FR-03 | System shall allow editing student information | High |
| FR-04 | System shall allow deleting a student record | High |
| FR-05 | System shall auto-generate a unique student ID | High |

### 3.3 Course Management

| ID | Requirement | Priority |
|----|------------|----------|
| FR-06 | System shall allow creating a course with name, code, credits, and description | High |
| FR-07 | System shall display all available courses | High |
| FR-08 | System shall allow editing and deleting courses | High |

### 3.4 Enrollment

| ID | Requirement | Priority |
|----|------------|----------|
| FR-09 | System shall allow enrolling a student into a course | High |
| FR-10 | System shall prevent duplicate enrollments | Medium |
| FR-11 | System shall allow removing a student from a course | Medium |

### 3.5 Grade Management

| ID | Requirement | Priority |
|----|------------|----------|
| FR-12 | System shall allow recording grades (A, B, C, D, F) for enrolled students | High |
| FR-13 | System shall calculate GPA per student based on grades and credits | High |
| FR-14 | System shall display a grade report per student | Medium |

### 3.6 Attendance Tracking

| ID | Requirement | Priority |
|----|------------|----------|
| FR-15 | System shall allow marking attendance (Present, Absent, Late) by date | High |
| FR-16 | System shall calculate attendance percentage per student per course | Medium |
| FR-17 | System shall display attendance reports | Medium |

### 3.7 Dashboard

| ID | Requirement | Priority |
|----|------------|----------|
| FR-18 | Dashboard shall show total students, courses, and enrollments | High |
| FR-19 | Dashboard shall display average GPA and attendance rate | Medium |
| FR-20 | Dashboard shall show recent activities | Low |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|----|---------|------------|
| NFR-01 | **Performance** | API responses shall complete within 500ms for up to 1000 records |
| NFR-02 | **Usability** | Interface shall be intuitive; new users should perform basic tasks without training |
| NFR-03 | **Reliability** | System shall handle invalid inputs gracefully with clear error messages |
| NFR-04 | **Scalability** | Database schema shall support migration to PostgreSQL/MySQL for larger deployments |
| NFR-05 | **Portability** | System shall run on Windows, Linux, and macOS without modification |
| NFR-06 | **Maintainability** | Code shall follow modular MVC-like architecture with clear separation of concerns |
| NFR-07 | **Security** | Input shall be sanitized to prevent SQL injection |
| NFR-08 | **Availability** | System shall support deployment on cloud platforms (Render, Railway) |

---

## 5. Entity-Relationship Diagram

```mermaid
erDiagram
    STUDENTS {
        int id PK
        string name
        string email
        string phone
        date dob
        string address
        datetime created_at
    }
    COURSES {
        int id PK
        string name
        string code
        int credits
        string description
        datetime created_at
    }
    ENROLLMENTS {
        int id PK
        int student_id FK
        int course_id FK
        datetime enrolled_at
    }
    GRADES {
        int id PK
        int enrollment_id FK
        string grade
        float grade_point
        datetime recorded_at
    }
    ATTENDANCE {
        int id PK
        int enrollment_id FK
        date date
        string status
        datetime recorded_at
    }

    STUDENTS ||--o{ ENROLLMENTS : "enrolls in"
    COURSES ||--o{ ENROLLMENTS : "has"
    ENROLLMENTS ||--o| GRADES : "receives"
    ENROLLMENTS ||--o{ ATTENDANCE : "tracks"
```

---

## 6. Data Flow Diagram (Level 0)

```mermaid
graph LR
    U[Administrator] -->|Student Data| P1[Student Management System]
    U -->|Course Data| P1
    U -->|Grade Data| P1
    U -->|Attendance Data| P1
    P1 -->|Reports & Stats| U
    P1 <-->|Read/Write| DB[(SQLite Database)]
```

---

## 7. Approval
This SRS document serves as the baseline for development. Any changes must go through a formal change-request process.
