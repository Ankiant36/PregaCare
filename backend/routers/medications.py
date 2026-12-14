from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import MedicationCreate, MedicationUpdate, ReminderInput

router = APIRouter(prefix="/api/medications", tags=["Medications & Reminders"])


def _fetch_patient_medications(cursor, patient_id: int):
    cursor.execute(
        """
        SELECT * FROM medications
        WHERE patient_id = %s
        ORDER BY is_active DESC, start_date DESC, medication_id DESC
        """,
        (patient_id,),
    )
    meds = [serialize_row(m) for m in cursor.fetchall()]
    if not meds:
        return []

    med_ids = [m["medication_id"] for m in meds]
    placeholders = ", ".join(["%s"] * len(med_ids))
    cursor.execute(
        f"""
        SELECT * FROM medication_reminders
        WHERE medication_id IN ({placeholders})
        ORDER BY reminder_time ASC
        """,
        tuple(med_ids),
    )
    reminders_by_med = {}
    for rem in cursor.fetchall():
        rem_clean = serialize_row(rem)
        reminders_by_med.setdefault(rem_clean["medication_id"], []).append(rem_clean)

    for med in meds:
        med["reminders"] = reminders_by_med.get(med["medication_id"], [])
    return meds


@router.get("")
def list_medications(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        meds = _fetch_patient_medications(cursor, current_user["patient_id"])
    return {"medications": meds}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_medication(
    payload: MedicationCreate, current_user=Depends(require_patient)
):
    if payload.end_date and payload.end_date < payload.start_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="End date cannot be earlier than start date.",
        )

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO medications (
                patient_id, medication_name, dosage, frequency,
                start_date, end_date, prescribed_by, instructions, is_active
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                current_user["patient_id"],
                payload.medication_name.strip(),
                payload.dosage.strip(),
                payload.frequency.strip(),
                payload.start_date,
                payload.end_date,
                payload.prescribed_by,
                payload.instructions,
                1 if payload.is_active else 0,
            ),
        )
        medication_id = cursor.lastrowid

        for rem in payload.reminders:
            cursor.execute(
                """
                INSERT INTO medication_reminders (
                    medication_id, reminder_time, days_of_week, is_enabled
                )
                VALUES (%s, %s, %s, %s)
                """,
                (
                    medication_id,
                    rem.reminder_time,
                    rem.days_of_week.strip(),
                    1 if rem.is_enabled else 0,
                ),
            )

        meds = _fetch_patient_medications(cursor, current_user["patient_id"])
    created = next((m for m in meds if m["medication_id"] == medication_id), None)
    return {"medication": created}


@router.put("/{medication_id}")
def update_medication(
    medication_id: int,
    payload: MedicationUpdate,
    current_user=Depends(require_patient),
):
    if payload.end_date and payload.end_date < payload.start_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="End date cannot be earlier than start date.",
        )

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE medications
            SET medication_name = %s,
                dosage = %s,
                frequency = %s,
                start_date = %s,
                end_date = %s,
                prescribed_by = %s,
                instructions = %s,
                is_active = %s
            WHERE medication_id = %s AND patient_id = %s
            """,
            (
                payload.medication_name.strip(),
                payload.dosage.strip(),
                payload.frequency.strip(),
                payload.start_date,
                payload.end_date,
                payload.prescribed_by,
                payload.instructions,
                1 if payload.is_active else 0,
                medication_id,
                current_user["patient_id"],
            ),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Medication record not found.",
            )
        meds = _fetch_patient_medications(cursor, current_user["patient_id"])
    updated = next((m for m in meds if m["medication_id"] == medication_id), None)
    return {"medication": updated}


@router.delete("/{medication_id}")
def delete_medication(medication_id: int, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "DELETE FROM medications WHERE medication_id = %s AND patient_id = %s",
            (medication_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Medication record not found.",
            )
    return {"message": "Medication and its reminders deleted."}


@router.post("/{medication_id}/reminders", status_code=status.HTTP_201_CREATED)
def add_reminder(
    medication_id: int,
    payload: ReminderInput,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "SELECT medication_id FROM medications WHERE medication_id = %s AND patient_id = %s",
            (medication_id, current_user["patient_id"]),
        )
        if not cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Medication record not found.",
            )

        cursor.execute(
            """
            INSERT INTO medication_reminders (
                medication_id, reminder_time, days_of_week, is_enabled
            )
            VALUES (%s, %s, %s, %s)
            """,
            (
                medication_id,
                payload.reminder_time,
                payload.days_of_week.strip(),
                1 if payload.is_enabled else 0,
            ),
        )
        reminder_id = cursor.lastrowid
        cursor.execute(
            "SELECT * FROM medication_reminders WHERE reminder_id = %s",
            (reminder_id,),
        )
        created = serialize_row(cursor.fetchone())
    return {"reminder": created}


@router.put("/reminders/{reminder_id}")
def toggle_or_update_reminder(
    reminder_id: int,
    payload: ReminderInput,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE medication_reminders mr
            INNER JOIN medications m ON m.medication_id = mr.medication_id
            SET mr.reminder_time = %s,
                mr.days_of_week = %s,
                mr.is_enabled = %s
            WHERE mr.reminder_id = %s AND m.patient_id = %s
            """,
            (
                payload.reminder_time,
                payload.days_of_week.strip(),
                1 if payload.is_enabled else 0,
                reminder_id,
                current_user["patient_id"],
            ),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Medication reminder not found.",
            )
        cursor.execute(
            "SELECT * FROM medication_reminders WHERE reminder_id = %s",
            (reminder_id,),
        )
        updated = serialize_row(cursor.fetchone())
    return {"reminder": updated}


@router.delete("/reminders/{reminder_id}")
def delete_reminder(reminder_id: int, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            DELETE mr FROM medication_reminders mr
            INNER JOIN medications m ON m.medication_id = mr.medication_id
            WHERE mr.reminder_id = %s AND m.patient_id = %s
            """,
            (reminder_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Medication reminder not found.",
            )
    return {"message": "Reminder deleted."}
