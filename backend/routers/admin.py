from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_admin
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import AdminAppointmentStatusUpdate, AdminPatientStatusUpdate

router = APIRouter(prefix="/api/admin", tags=["Administration"])


@router.get("/overview")
def get_admin_overview(current_user=Depends(require_admin)):
    with get_db_cursor() as cursor:
        cursor.execute("SELECT COUNT(*) AS count FROM patients")
        total_patients = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM doctors WHERE is_active = 1")
        active_doctors = cursor.fetchone()["count"]

        cursor.execute(
            "SELECT COUNT(*) AS count FROM appointments WHERE status = 'scheduled'"
        )
        scheduled_appointments = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM health_records")
        total_health_records = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM symptom_logs")
        total_symptom_logs = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM pregnancies WHERE status = 'active'")
        active_pregnancies = cursor.fetchone()["count"]

    return {
        "metrics": {
            "total_patients": total_patients,
            "active_doctors": active_doctors,
            "scheduled_appointments": scheduled_appointments,
            "total_health_records": total_health_records,
            "total_symptom_logs": total_symptom_logs,
            "active_pregnancies": active_pregnancies,
        }
    }


@router.get("/patients")
def list_registered_patients(current_user=Depends(require_admin)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT u.user_id, u.full_name, u.email, u.is_active, u.created_at,
                   p.patient_id, p.phone, p.blood_group, p.date_of_birth,
                   pr.lmp_date, pr.estimated_due_date, pr.current_week, pr.trimester,
                   (SELECT COUNT(*) FROM health_records hr WHERE hr.patient_id = p.patient_id) AS health_record_count,
                   (SELECT COUNT(*) FROM symptom_logs sl WHERE sl.patient_id = p.patient_id) AS symptom_count,
                   (SELECT COUNT(*) FROM appointments ap WHERE ap.patient_id = p.patient_id) AS appointment_count
            FROM users u
            INNER JOIN patients p ON p.user_id = u.user_id
            LEFT JOIN pregnancies pr ON pr.patient_id = p.patient_id
            WHERE u.role = 'patient'
            ORDER BY u.created_at DESC
            """
        )
        rows = [serialize_row(r) for r in cursor.fetchall()]
    return {"patients": rows}


@router.patch("/patients/{patient_id}/status")
def update_patient_account_status(
    patient_id: int,
    payload: AdminPatientStatusUpdate,
    current_user=Depends(require_admin),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE users u
            INNER JOIN patients p ON p.user_id = u.user_id
            SET u.is_active = %s
            WHERE p.patient_id = %s AND u.role = 'patient'
            """,
            (1 if payload.is_active else 0, patient_id),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient account not found.",
            )
    return {
        "patient_id": patient_id,
        "is_active": payload.is_active,
        "message": "Patient account status updated.",
    }


@router.get("/patients/{patient_id}/records")
def get_patient_records_for_admin(
    patient_id: int, current_user=Depends(require_admin)
):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT u.full_name, u.email, u.is_active,
                   p.patient_id, p.phone, p.blood_group, p.date_of_birth,
                   p.emergency_contact_name, p.emergency_contact_phone
            FROM patients p
            INNER JOIN users u ON u.user_id = p.user_id
            WHERE p.patient_id = %s
            """,
            (patient_id,),
        )
        patient = cursor.fetchone()
        if not patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient not found.",
            )

        cursor.execute(
            "SELECT * FROM pregnancies WHERE patient_id = %s", (patient_id,)
        )
        pregnancy = serialize_row(cursor.fetchone())

        cursor.execute(
            """
            SELECT record_id, record_date, weight_kg, systolic_bp, diastolic_bp,
                   blood_sugar_mg_dl, heart_rate_bpm, notes
            FROM health_records
            WHERE patient_id = %s
            ORDER BY record_date DESC
            LIMIT 10
            """,
            (patient_id,),
        )
        health_records = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT symptom_id, log_date, symptom_name, severity, notes
            FROM symptom_logs
            WHERE patient_id = %s
            ORDER BY log_date DESC
            LIMIT 10
            """,
            (patient_id,),
        )
        symptoms = [serialize_row(r) for r in cursor.fetchall()]

        cursor.execute(
            """
            SELECT a.appointment_id, a.appointment_date, a.appointment_time,
                   a.reason, a.status, d.full_name AS doctor_name
            FROM appointments a
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            WHERE a.patient_id = %s
            ORDER BY a.appointment_date DESC
            LIMIT 10
            """,
            (patient_id,),
        )
        appointments = [serialize_row(r) for r in cursor.fetchall()]

    return {
        "patient": serialize_row(patient),
        "pregnancy": pregnancy,
        "health_records": health_records,
        "symptoms": symptoms,
        "appointments": appointments,
    }


@router.get("/appointments")
def list_all_appointments(current_user=Depends(require_admin)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT a.appointment_id, a.appointment_date, a.appointment_time,
                   a.reason, a.status, a.notes, a.created_at,
                   p.patient_id, u.full_name AS patient_name, u.email AS patient_email,
                   d.doctor_id, d.full_name AS doctor_name, d.specialization
            FROM appointments a
            INNER JOIN patients p ON p.patient_id = a.patient_id
            INNER JOIN users u ON u.user_id = p.user_id
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
            """
        )
        rows = [serialize_row(r) for r in cursor.fetchall()]
    return {"appointments": rows}


@router.patch("/appointments/{appointment_id}")
def admin_update_appointment_status(
    appointment_id: int,
    payload: AdminAppointmentStatusUpdate,
    current_user=Depends(require_admin),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE appointments
            SET status = %s,
                notes = COALESCE(%s, notes)
            WHERE appointment_id = %s
            """,
            (payload.status, payload.notes, appointment_id),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found.",
            )
    return {"appointment_id": appointment_id, "status": payload.status}


@router.get("/activity")
def get_system_activity(current_user=Depends(require_admin)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            (
                SELECT 'Patient Registration' AS event_type,
                       u.full_name AS actor_name,
                       CONCAT('Registered account (', u.email, ')') AS description,
                       u.created_at AS event_time
                FROM users u
                WHERE u.role = 'patient'
            )
            UNION ALL
            (
                SELECT 'Appointment Booked' AS event_type,
                       u.full_name AS actor_name,
                       CONCAT('Scheduled with ', d.full_name, ' on ', a.appointment_date) AS description,
                       a.created_at AS event_time
                FROM appointments a
                INNER JOIN patients p ON p.patient_id = a.patient_id
                INNER JOIN users u ON u.user_id = p.user_id
                INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            )
            UNION ALL
            (
                SELECT 'Health Record Logged' AS event_type,
                       u.full_name AS actor_name,
                       CONCAT('BP ', hr.systolic_bp, '/', hr.diastolic_bp, ' mmHg · Weight ', hr.weight_kg, ' kg') AS description,
                       hr.created_at AS event_time
                FROM health_records hr
                INNER JOIN patients p ON p.patient_id = hr.patient_id
                INNER JOIN users u ON u.user_id = p.user_id
            )
            UNION ALL
            (
                SELECT 'Symptom Logged' AS event_type,
                       u.full_name AS actor_name,
                       CONCAT(sl.symptom_name, ' (', sl.severity, ')') AS description,
                       sl.created_at AS event_time
                FROM symptom_logs sl
                INNER JOIN patients p ON p.patient_id = sl.patient_id
                INNER JOIN users u ON u.user_id = p.user_id
            )
            ORDER BY event_time DESC
            LIMIT 25
            """
        )
        activity = [serialize_row(r) for r in cursor.fetchall()]
    return {"activity": activity}
