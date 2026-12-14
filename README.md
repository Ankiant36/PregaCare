# PregaCare – Pregnancy Wellness and Health Monitoring

**PregaCare** is a full-stack pregnancy wellness and maternal health monitoring web application developed with **React.js (Vite, JavaScript, CSS3)**, **Python (FastAPI)**, and **MySQL (`pregacare_db`)**.

> **Academic Disclaimer:** PregaCare is an academic Software Engineering and Database Management System (DBMS) project designed to organize pregnancy tracking, health records, appointments, medications, and educational resources. It does **not** provide medical diagnoses or replace professional medical consultation.

---

## Project Structure

```text
pregacare/
├── backend/
│   ├── authentication/       # bcrypt password hashing, JWT tokens, RBAC guards
│   ├── database/             # MySQL connection pooling & parameterized SQL helpers
│   ├── models/               # Naegele's Rule LMP/EDD pregnancy calculations
│   ├── routers/              # FastAPI REST endpoints (auth, patients, pregnancies, health, symptoms, doctors, appointments, medications, wellness, admin)
│   ├── schemas/              # Pydantic validation models
│   ├── scripts/
│   │   └── create_admin.py   # CLI utility to securely create/promote an admin account
│   ├── .env.example
│   ├── main.py               # FastAPI application entry point
│   └── requirements.txt
├── database/
│   └── pregacare_db.sql      # Complete MySQL Workbench schema + seed script (10 tables)
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── LIVE_DEMO_GUIDE.md
├── src/                      # React + Vite JavaScript Frontend
│   ├── assets/
│   ├── components/
│   ├── pages/                # All 12 Patient, Admin, and Auth pages
│   ├── services/             # Fetch REST API client & in-memory AuthContext
│   ├── styles/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## Setup Instructions

### 1. MySQL Database Setup (MySQL Workbench)
1. Open **MySQL Workbench** and connect to your local MySQL Server instance.
2. Open `database/pregacare_db.sql`.
3. Execute the entire script (`⚡` Execute). This creates:
   - Database `pregacare_db`
   - All **10 normalized tables**: `users`, `patients`, `doctors`, `pregnancies`, `health_records`, `symptom_logs`, `appointments`, `medications`, `medication_reminders`, `weekly_guides`
   - Seed records for `doctors` (5 specialists) and `weekly_guides` (Weeks 1–40)

### 2. Python FastAPI Backend Setup
```bash
cd backend
python3 -m venv venv

# Activate virtual environment:
# macOS / Linux:
source venv/bin/activate
# Windows PowerShell:
# .\venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.example .env
```
Edit `backend/.env` with your MySQL credentials and JWT secret:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=pregacare_db
JWT_SECRET=replace_with_a_long_random_secret_key
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 3. Create an Administrator Account
Run the secure CLI utility from `backend/`:
```bash
python scripts/create_admin.py
```
Enter the administrator's full name, email, and password (minimum 8 characters), or supply `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` environment variables.

### 4. Run the Backend Server
From `backend/`:
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- Interactive FastAPI Swagger UI: `http://127.0.0.1:8000/docs`
- Health & MySQL check: `http://127.0.0.1:8000/api/health`

### 5. Run the React + Vite Frontend
From the project root:
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.
