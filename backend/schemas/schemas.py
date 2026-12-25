from datetime import date, time
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


# --- AUTHENTICATION ---
class RegisterPatientRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=30)
    date_of_birth: Optional[date] = None
    blood_group: Optional[str] = Field(default=None, max_length=10)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)
    expected_role: Optional[Literal["patient", "admin"]] = None


# --- PATIENT PROFILE ---
class PatientProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    date_of_birth: Optional[date] = None
    phone: Optional[str] = Field(default=None, max_length=30)
    blood_group: Optional[str] = Field(default=None, max_length=10)
    emergency_contact_name: Optional[str] = Field(default=None, max_length=120)
    emergency_contact_phone: Optional[str] = Field(default=None, max_length=30)
    address: Optional[str] = Field(default=None, max_length=255)
    medical_notes: Optional[str] = Field(default=None, max_length=2000)


# --- PREGNANCY TRACKING ---
class PregnancyUpsertRequest(BaseModel):
    lmp_date: date
    pre_pregnancy_weight_kg: Optional[float] = Field(default=None, gt=25, lt=250)
    gravida: int = Field(default=1, ge=1, le=20)
    para: int = Field(default=0, ge=0, le=20)
    status: Literal["active", "completed", "archived"] = "active"
    notes: Optional[str] = Field(default=None, max_length=2000)

    @field_validator("lmp_date")
    @classmethod
    def validate_lmp_date(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("LMP date cannot be in the future.")
        if (date.today() - value).days > 315:
            raise ValueError("LMP date is more than 45 weeks ago; please verify the date.")
        return value


# --- HEALTH RECORDS ---
class HealthRecordCreate(BaseModel):
    record_date: date
    weight_kg: float = Field(..., gt=25, lt=250)
    systolic_bp: int = Field(..., ge=60, le=250)
    diastolic_bp: int = Field(..., ge=35, le=150)
    blood_sugar_mg_dl: Optional[float] = Field(default=None, ge=30, le=550)
    heart_rate_bpm: Optional[int] = Field(default=None, ge=35, le=220)
    notes: Optional[str] = Field(default=None, max_length=1000)


# --- SYMPTOM TRACKING ---
class SymptomLogCreate(BaseModel):
    log_date: date
    symptom_name: str = Field(..., min_length=2, max_length=120)
    severity: Literal["mild", "moderate", "severe"] = "mild"
    notes: Optional[str] = Field(default=None, max_length=1000)


# --- MENTAL HEALTH SUPPORT ---
class MentalHealthCheckInCreate(BaseModel):
    check_in_date: date
    mood: Literal["calm", "happy", "tired", "anxious", "overwhelmed"] = "calm"
    stress_level: Literal["low", "moderate", "high"] = "low"
    sleep_hours: Optional[float] = Field(default=None, ge=0, le=24)
    notes: Optional[str] = Field(default=None, max_length=1000)


class MentalHealthCheckInPatch(BaseModel):
    check_in_date: Optional[date] = None
    mood: Optional[Literal["calm", "happy", "tired", "anxious", "overwhelmed"]] = None
    stress_level: Optional[Literal["low", "moderate", "high"]] = None
    sleep_hours: Optional[float] = Field(default=None, ge=0, le=24)
    notes: Optional[str] = Field(default=None, max_length=1000)


# --- DOCTORS ---
class DoctorUpsertRequest(BaseModel):
    full_name: str = Field(..., min_length=3, max_length=120)
    specialization: str = Field(..., min_length=2, max_length=120)
    hospital_clinic: str = Field(..., min_length=2, max_length=160)
    email: EmailStr
    phone: str = Field(..., min_length=5, max_length=30)
    available_days: str = Field(..., min_length=2, max_length=120)
    consultation_hours: str = Field(..., min_length=2, max_length=80)
    bio: Optional[str] = Field(default=None, max_length=1500)
    is_active: bool = True


# --- APPOINTMENTS ---
class AppointmentCreate(BaseModel):
    doctor_id: int = Field(..., gt=0)
    appointment_date: date
    appointment_time: time
    reason: str = Field(..., min_length=3, max_length=255)
    notes: Optional[str] = Field(default=None, max_length=1000)


class AppointmentUpdate(BaseModel):
    doctor_id: Optional[int] = Field(default=None, gt=0)
    appointment_date: Optional[date] = None
    appointment_time: Optional[time] = None
    reason: Optional[str] = Field(default=None, min_length=3, max_length=255)
    status: Optional[Literal["scheduled", "completed", "cancelled"]] = None
    notes: Optional[str] = Field(default=None, max_length=1000)


# --- MEDICATIONS & REMINDERS ---
class ReminderInput(BaseModel):
    reminder_time: time
    days_of_week: str = Field(default="Daily", min_length=2, max_length=60)
    is_enabled: bool = True


class MedicationCreate(BaseModel):
    medication_name: str = Field(..., min_length=2, max_length=150)
    dosage: str = Field(..., min_length=1, max_length=80)
    frequency: str = Field(..., min_length=2, max_length=80)
    start_date: date
    end_date: Optional[date] = None
    prescribed_by: Optional[str] = Field(default=None, max_length=120)
    instructions: Optional[str] = Field(default=None, max_length=1000)
    is_active: bool = True
    reminders: List[ReminderInput] = Field(default_factory=list)


class MedicationUpdate(BaseModel):
    medication_name: str = Field(..., min_length=2, max_length=150)
    dosage: str = Field(..., min_length=1, max_length=80)
    frequency: str = Field(..., min_length=2, max_length=80)
    start_date: date
    end_date: Optional[date] = None
    prescribed_by: Optional[str] = Field(default=None, max_length=120)
    instructions: Optional[str] = Field(default=None, max_length=1000)
    is_active: bool = True


# --- ADMIN ---
class AdminPatientStatusUpdate(BaseModel):
    is_active: bool


class AdminAppointmentStatusUpdate(BaseModel):
    status: Literal["scheduled", "completed", "cancelled"]
    notes: Optional[str] = Field(default=None, max_length=1000)
