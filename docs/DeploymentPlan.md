# Deployment Plan
## Student Management System
**Version:** 1.0 | **Date:** 2026-03-27  
**Target Platform:** Render.com (Free Tier)

---

## 1. What is Deployment?

Deployment means putting your application on the internet so anyone can access it from a URL (like `https://your-app.onrender.com`). Right now the app only runs on your computer — deployment makes it available worldwide.

---

## 2. Pre-Deployment Checklist

| # | Task | Status |
|---|------|--------|
| 1 | All features working locally (`npm start`) | ☐ |
| 2 | All tests passing (`npm test`) | ☐ |
| 3 | Code pushed to GitHub | ☐ |

---

## 3. Step-by-Step: Push Code to GitHub

You need a **GitHub account**. If you don't have one, sign up free at [github.com](https://github.com).

### Step 3.1 — Install Git (if not installed)
Download and install from [git-scm.com](https://git-scm.com/downloads).

### Step 3.2 — Create a GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. **Repository name:** `student-management-system`
3. Keep it **Public**
4. Do NOT check "Add a README file" (we already have one)
5. Click **Create repository**

### Step 3.3 — Push your code
Open a terminal/command prompt **inside** the `student-management-system` folder and run these commands one by one:

```bash
git init
git add .
git commit -m "Initial commit - Student Management System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/student-management-system.git
git push -u origin main
```

> **Replace `YOUR_USERNAME`** with your actual GitHub username.

---

## 4. Step-by-Step: Deploy on Render.com (FREE)

### Step 4.1 — Create a Render Account
1. Go to [render.com](https://render.com)
2. Click **Get Started for Free**
3. Sign up with your **GitHub account** (easiest option)

### Step 4.2 — Create a New Web Service
1. Once logged in, click **New** → **Web Service**
2. Connect your GitHub account if not already connected
3. Find and select your `student-management-system` repository
4. Fill in the settings:

| Setting | Value |
|---------|-------|
| **Name** | `student-management-system` (or any name you like) |
| **Region** | Choose the closest to you |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | **Free** |

5. Click **Create Web Service**

### Step 4.3 — Wait for Deployment
- Render will automatically install dependencies and start your app
- This takes **2-5 minutes** the first time
- Once done, you'll see a green **"Live"** badge
- Your app URL will be: `https://student-management-system-xxxx.onrender.com`

### Step 4.4 — Open Your App
Click the URL shown on the Render dashboard. Your Student Management System is now live on the internet! 🎉

---

## 5. Important Notes About Free Tier

> ⚠️ **Free tier limitations:**
> - The app **goes to sleep after 15 minutes of inactivity**. The first request after sleeping takes ~30 seconds to wake up.
> - SQLite database is stored on disk. On the free tier, **data may be lost when the service restarts** (Render's free tier uses ephemeral storage).
> - For a production app, you would upgrade to a paid tier or switch to a hosted PostgreSQL database.

---

## 6. How to Update Your App After Deployment

Whenever you make changes to your code:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

Render **automatically redeploys** when you push to GitHub. No manual steps needed.

---

## 7. Folder Structure Explained (For Beginners)

```
student-management-system/
│
├── public/                  ← FRONTEND (what users see in the browser)
│   ├── index.html          ← The main page structure (skeleton of the website)
│   ├── style.css           ← How the website LOOKS (colors, layout, animations)
│   └── app.js              ← How the website BEHAVES (button clicks, form submissions)
│
├── routes/                  ← BACKEND API (handles data behind the scenes)
│   ├── students.js         ← Handles adding/editing/deleting student records
│   ├── courses.js          ← Handles adding/editing/deleting courses
│   ├── enrollments.js      ← Handles enrolling students into courses
│   ├── grades.js           ← Handles recording and calculating grades
│   ├── attendance.js       ← Handles marking attendance
│   └── dashboard.js        ← Calculates statistics for the dashboard
│
├── tests/                   ← AUTOMATED TESTS (verify everything works)
│   ├── students.test.js    ← Tests for student features
│   └── courses.test.js     ← Tests for course features
│
├── docs/                    ← DOCUMENTATION
│   ├── SRS.md              ← Requirements document
│   ├── SystemDesign.md     ← Architecture & design
│   ├── TestingReport.md    ← Test results
│   └── DeploymentPlan.md   ← This file!
│
├── server.js               ← ENTRY POINT — starts the web server
├── db.js                   ← DATABASE — creates tables, connects to SQLite
├── package.json            ← PROJECT CONFIG — lists dependencies and scripts
├── .gitignore              ← Tells Git which files NOT to upload
└── README.md               ← Project overview
```

### How it all works together:

```
User opens browser → index.html loads → style.css makes it look nice
                                       → app.js handles interactions
                                       
User clicks "Add Student" → app.js sends request to server.js
                           → server.js routes it to routes/students.js
                           → students.js saves to database (db.js)
                           → Response sent back to app.js
                           → app.js updates the page
```

---

## 8. Rollback Plan

If something goes wrong after deployment:

1. Go to Render dashboard → your service
2. Click **Events** tab
3. Find the last working deploy
4. Click **Redeploy** on that version

Or revert your code on GitHub:
```bash
git revert HEAD
git push
```

---

## 9. Post-Deployment Verification

After deploying, verify these work:

| # | Check | Expected Result |
|---|-------|----------------|
| 1 | Open the app URL | Dashboard loads with statistics |
| 2 | Add a student | Student appears in the list |
| 3 | Add a course | Course appears in the list |
| 4 | Enroll student in course | Enrollment shows up |
| 5 | Record a grade | Grade appears, GPA updates on dashboard |
| 6 | Mark attendance | Attendance record appears |
| 7 | Check dashboard | All stats update correctly |

---

## 10. Alternative Free Hosting Options

If Render doesn't work for you, here are alternatives:

| Platform | URL | Notes |
|----------|-----|-------|
| **Railway** | [railway.app](https://railway.app) | $5 free credit/month, better uptime |
| **Cyclic** | [cyclic.sh](https://cyclic.sh) | No sleep, free tier available |
| **Glitch** | [glitch.com](https://glitch.com) | Great for beginners, in-browser editor |
