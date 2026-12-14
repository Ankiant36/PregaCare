from fastapi import APIRouter, Depends, HTTPException, Query, status

from authentication.security import get_current_user, require_admin
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import DoctorUpsertRequest

router = APIRouter(prefix="/api/doctors", tags=["Doctors"])


@router.get("")
def list_doctors(
    include_inactive: bool = Query(default=False),
    current_user=Depends(get_current_user),
):
    with get_db_cursor() as cursor:
        if include_inactive and current_user["role"] == "admin":
            cursor.execute("SELECT * FROM doctors ORDER BY full_name ASC")
        else:
            cursor.execute(
                "SELECT * FROM doctors WHERE is_active = 1 ORDER BY full_name ASC"
            )
        rows = [serialize_row(r) for r in cursor.fetchall()]
    return {"doctors": rows}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_doctor(payload: DoctorUpsertRequest, current_user=Depends(require_admin)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO doctors (
                full_name, specialization, hospital_clinic, email, phone,
                available_days, consultation_hours, bio, is_active
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                payload.full_name.strip(),
                payload.specialization.strip(),
                payload.hospital_clinic.strip(),
                payload.email.lower().strip(),
                payload.phone.strip(),
                payload.available_days.strip(),
                payload.consultation_hours.strip(),
                payload.bio,
                1 if payload.is_active else 0,
            ),
        )
        doctor_id = cursor.lastrowid
        cursor.execute("SELECT * FROM doctors WHERE doctor_id = %s", (doctor_id,))
        created = serialize_row(cursor.fetchone())
    return {"doctor": created}


@router.put("/{doctor_id}")
def update_doctor(
    doctor_id: int,
    payload: DoctorUpsertRequest,
    current_user=Depends(require_admin),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE doctors
            SET full_name = %s,
                specialization = %s,
                hospital_clinic = %s,
                email = %s,
                phone = %s,
                available_days = %s,
                consultation_hours = %s,
                bio = %s,
                is_active = %s
            WHERE doctor_id = %s
            """,
            (
                payload.full_name.strip(),
                payload.specialization.strip(),
                payload.hospital_clinic.strip(),
                payload.email.lower().strip(),
                payload.phone.strip(),
                payload.available_days.strip(),
                payload.consultation_hours.strip(),
                payload.bio,
                1 if payload.is_active else 0,
                doctor_id,
            ),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found."
            )
        cursor.execute("SELECT * FROM doctors WHERE doctor_id = %s", (doctor_id,))
        updated = serialize_row(cursor.fetchone())
    return {"doctor": updated}


@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: int, current_user=Depends(require_admin)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "SELECT COUNT(*) AS appt_count FROM appointments WHERE doctor_id = %s",
            (doctor_id,),
        )
        count_row = cursor.fetchone()
        if count_row and count_row["appt_count"] > 0:
            cursor.execute(
                "UPDATE doctors SET is_active = 0 WHERE doctor_id = %s", (doctor_id,)
            )
            return {
                "message": "Doctor has existing appointments and was deactivated instead of hard-deleted."
            }

        cursor.execute("DELETE FROM doctors WHERE doctor_id = %s", (doctor_id,))
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found."
            )
    return {"message": "Doctor removed from directory."}
