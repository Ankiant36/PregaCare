import os
from dotenv import load_dotenv
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

load_dotenv()

app = FastAPI(
    title="PregaCare – Pregnancy Wellness and Health Monitoring API",
    description="REST API backend built with Python, FastAPI, Pydantic, and MySQL.",
    version="1.0.0",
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
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation failed.", "errors": exc.errors()},
    )


@app.get("/api/health", tags=["System"], summary="Check API status")
def health_check():
    return {
        "status": "ok",
        "application": "PregaCare – Pregnancy Wellness and Health Monitoring",
        "message": "FastAPI backend is running!",
    }