from fastapi import APIRouter, Depends

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from models.pregnancy_calc import calculate_pregnancy_metrics
from schemas.schemas import PatientProfileUpdate

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.get("/profile")
def get_patient_profile(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT u.user_id, u.full_name, u.email, u.created_at,
                   p.patient_id, p.date_of_birth, p.phone, p.blood_group,
                   p.emergency_contact_name, p.emergency_contact_phone,
                   p.address, p.medical_notes
            FROM users u
            INNER JOIN patients p ON p.user_id = u.user_id
            WHERE p.patient_id = %s
            """,
            (current_user["patient_id"],),
        )
        profile = cursor.fetchone()
    return serialize_row(profile)


@router.put("/profile")
def update_patient_profile(
    payload: PatientProfileUpdate, current_user=Depends(require_patient)
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "UPDATE users SET full_name = %s WHERE user_id = %s",
            (payload.full_name.strip(), current_user["user_id"]),
        )
        cursor.execute(
            """
            UPDATE patients
            SET date_of_birth = %s,
                phone = %s,
                blood_group = %s,
                emergency_contact_name = %s,
                emergency_contact_phone = %s,
                address = %s,
                medical_notes = %s
            WHERE patient_id = %s
            """,
            (
                payload.date_of_birth,
                payload.phone,
                payload.blood_group,
                payload.emergency_contact_name,
                payload.emergency_contact_phone,
                payload.address,
                payload.medical_notes,
                current_user["patient_id"],
            ),
        )

    return get_patient_profile(current_user)


@router.get("/dashboard")
def get_patient_dashboard(current_user=Depends(require_patient)):
    patient_id = current_user["patient_id"]

    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT pregnancy_id, lmp_date, estimated_due_date, current_week,
                   trimester, pre_pregnancy_weight_kg, gravida, para, status, notes
            FROM pregnancies
            WHERE patient_id = %s
            """,
            (patient_id,),
        )
        pregnancy_row = cursor.fetchone()

        pregnancy_summary = None
        weekly_guide = None
        if pregnancy_row:
            calc = calculate_pregnancy_metrics(pregnancy_row["lmp_date"])
            pregnancy_summary = {
                **serialize_row(pregnancy_row),
                "current_week": calc["current_week"],
                "current_day_in_week": calc["current_day_in_week"],
                "trimester": calc["trimester"],
                "trimester_label": calc["trimester_label"],
                "progress_percent": calc["progress_percent"],
                "days_remaining": calc["days_remaining"],
                "estimated_due_date": calc["estimated_due_date"].isoformat(),
                "disclaimer": calc["disclaimer"],
            }
            guide_week = max(1, min(40, calc["current_week"]))
            cursor.execute(
                "SELECT * FROM weekly_guides WHERE week_number = %s",
                (guide_week,),
            )
            weekly_guide = serialize_row(cursor.fetchone())

        cursor.execute(
            """
            SELECT record_id, record_date, weight_kg, systolic_bp, diastolic_bp,
                   blood_sugar_mg_dl, heart_rate_bpm, notes
            FROM health_records
            WHERE patient_id = %s
            ORDER BY record_date DESC, record_id DESC
            LIMIT 5
            """,
            (patient_id,),
        )
        recent_health_records = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT a.appointment_id, a.appointment_date, a.appointment_time,
                   a.reason, a.status, d.doctor_id, d.full_name AS doctor_name,
                   d.specialization, d.hospital_clinic
            FROM appointments a
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            WHERE a.patient_id = %s
              AND a.status = 'scheduled'
              AND a.appointment_date >= CURDATE()
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
            LIMIT 5
            """,
            (patient_id,),
        )
        upcoming_appointments = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT m.medication_id, m.medication_name, m.dosage, m.frequency,
                   mr.reminder_id, mr.reminder_time, mr.days_of_week, mr.is_enabled
            FROM medications m
            INNER JOIN medication_reminders mr ON mr.medication_id = m.medication_id
            WHERE m.patient_id = %s
              AND m.is_active = 1
              AND mr.is_enabled = 1
            ORDER BY mr.reminder_time ASC
            LIMIT 8
            """,
            (patient_id,),
        )
        medication_reminders = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT symptom_id, log_date, symptom_name, severity, notes
            FROM symptom_logs
            WHERE patient_id = %s
            ORDER BY log_date DESC, symptom_id DESC
            LIMIT 4
            """,
            (patient_id,),
        )
        recent_symptoms = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT checkin_id, check_in_date, mood, stress_level, sleep_hours, notes
            FROM mental_health_logs
            WHERE patient_id = %s
            ORDER BY check_in_date DESC, checkin_id DESC
            LIMIT 1
            """,
            (patient_id,),
        )
        latest_mental_health = serialize_row(cursor.fetchone())

    return {
        "patient_name": current_user["full_name"],
        "patient_id": patient_id,
        "pregnancy": pregnancy_summary,
        "weekly_guide": weekly_guide,
        "recent_health_records": recent_health_records,
        "upcoming_appointments": upcoming_appointments,
        "medication_reminders": medication_reminders,
        "recent_symptoms": recent_symptoms,
        "latest_mental_health": latest_mental_health,
    }
