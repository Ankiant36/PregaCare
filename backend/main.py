import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database.connection import get_db_cursor
from routers import (
    admin,
    appointments,
    auth,
    doctors,
    health_records,
    medications,
    patients,
    pregnancies,
    symptoms,
    wellness,
)

load_dotenv()

app = FastAPI(
    title="PregaCare – Pregnancy Wellness and Health Monitoring API",
    description=(
        "REST API backend for PregaCare – Pregnancy Wellness and Health Monitoring. "
        "Academic Software Engineering & DBMS project powered by FastAPI and MySQL."
    ),
    version="1.0.0",
)

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/api/health", tags=["System"])
def health_check():
    try:
        with get_db_cursor() as cursor:
            cursor.execute("SELECT DATABASE() AS db_name, 1 AS ok")
            row = cursor.fetchone()
        return {
            "status": "ok",
            "application": "PregaCare – Pregnancy Wellness and Health Monitoring",
            "database": row["db_name"] if row else "pregacare_db",
        }
    except HTTPException as exc:
        return {
            "status": "error",
            "application": "PregaCare – Pregnancy Wellness and Health Monitoring",
            "detail": exc.detail,
        }
    except Exception as exc:
        return {
            "status": "error",
            "application": "PregaCare – Pregnancy Wellness and Health Monitoring",
            "detail": str(exc),
        }


app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(pregnancies.router)
app.include_router(health_records.router)
app.include_router(symptoms.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(medications.router)
app.include_router(wellness.router)
app.include_router(admin.router)
