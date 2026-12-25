import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database.connection import get_db_cursor
from routers import (
    admin,
    appointments,
    auth,
    doctors,
    health_records,
    medications,
    mental_health,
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
        "Built with Python, FastAPI, Pydantic, and MySQL."
    ),
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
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


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    """Return clean, readable validation errors for Pydantic input checks."""
    details = [
        {
            "field": ".".join(str(part) for part in err.get("loc", []) if part != "body"),
            "message": err.get("msg", "Invalid value"),
        }
        for err in exc.errors()
    ]
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation failed.", "errors": details},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, _exc: Exception):
    """Prevent internal tracebacks from leaking in API responses."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


@app.get("/api/health", tags=["System"], summary="Health and database status check")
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
app.include_router(mental_health.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(medications.router)
app.include_router(wellness.router)
app.include_router(admin.router)
