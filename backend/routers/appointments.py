from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import AppointmentCreate, AppointmentUpdate

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.get("")
def list_my_appointments(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT a.appointment_id, a.patient_id, a.doctor_id,
                   a.appointment_date, a.appointment_time, a.reason,
                   a.status, a.notes, a.created_at,
                   d.full_name AS doctor_name, d.specialization,
                   d.hospital_clinic, d.phone AS doctor_phone
            FROM appointments a
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            WHERE a.patient_id = %s
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
            """,
            (current_user["patient_id"],),
        )
        rows = [serialize_row(r) for r in cursor.fetchall()]
    return {"appointments": rows}


@router.post("", status_code=status.HTTP_201_CREATED)
def book_appointment(
    payload: AppointmentCreate, current_user=Depends(require_patient)
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "SELECT doctor_id, is_active FROM doctors WHERE doctor_id = %s",
            (payload.doctor_id,),
        )
        doctor = cursor.fetchone()
        if not doctor or not doctor["is_active"]:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected doctor is not available.",
            )

        cursor.execute(
            """
            INSERT INTO appointments (
                patient_id, doctor_id, appointment_date, appointment_time,
                reason, status, notes
            )
            VALUES (%s, %s, %s, %s, %s, 'scheduled', %s)
            """,
            (
                current_user["patient_id"],
                payload.doctor_id,
                payload.appointment_date,
                payload.appointment_time,
                payload.reason.strip(),
                payload.notes,
            ),
        )
        appointment_id = cursor.lastrowid
        cursor.execute(
            """
            SELECT a.*, d.full_name AS doctor_name, d.specialization, d.hospital_clinic
            FROM appointments a
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            WHERE a.appointment_id = %s
            """,
            (appointment_id,),
        )
        created = serialize_row(cursor.fetchone())
    return {"appointment": created}


@router.put("/{appointment_id}")
def update_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "SELECT * FROM appointments WHERE appointment_id = %s AND patient_id = %s",
            (appointment_id, current_user["patient_id"]),
        )
        existing = cursor.fetchone()
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found.",
            )

        doctor_id = payload.doctor_id or existing["doctor_id"]
        if payload.doctor_id:
            cursor.execute(
                "SELECT doctor_id FROM doctors WHERE doctor_id = %s AND is_active = 1",
                (doctor_id,),
            )
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Selected doctor is not available.",
                )

        cursor.execute(
            """
            UPDATE appointments
            SET doctor_id = %s,
                appointment_date = %s,
                appointment_time = %s,
                reason = %s,
                status = %s,
                notes = %s
            WHERE appointment_id = %s AND patient_id = %s
            """,
            (
                doctor_id,
                payload.appointment_date or existing["appointment_date"],
                payload.appointment_time or existing["appointment_time"],
                payload.reason.strip() if payload.reason else existing["reason"],
                payload.status or existing["status"],
                payload.notes if payload.notes is not None else existing["notes"],
                appointment_id,
                current_user["patient_id"],
            ),
        )
        cursor.execute(
            """
            SELECT a.*, d.full_name AS doctor_name, d.specialization, d.hospital_clinic
            FROM appointments a
            INNER JOIN doctors d ON d.doctor_id = a.doctor_id
            WHERE a.appointment_id = %s
            """,
            (appointment_id,),
        )
        updated = serialize_row(cursor.fetchone())
    return {"appointment": updated}


@router.delete("/{appointment_id}")
def delete_appointment(appointment_id: int, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "DELETE FROM appointments WHERE appointment_id = %s AND patient_id = %s",
            (appointment_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found.",
            )
    return {"message": "Appointment deleted."}
