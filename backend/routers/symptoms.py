from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import SymptomLogCreate

router = APIRouter(prefix="/api/symptoms", tags=["Symptom Tracking"])


@router.get("")
def list_symptoms(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT symptom_id, patient_id, log_date, symptom_name,
                   severity, notes, created_at, updated_at
            FROM symptom_logs
            WHERE patient_id = %s
            ORDER BY log_date DESC, symptom_id DESC
            """,
            (current_user["patient_id"],),
        )
        rows = [serialize_row(row) for row in cursor.fetchall()]
    return {"symptoms": rows}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_symptom(payload: SymptomLogCreate, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO symptom_logs (patient_id, log_date, symptom_name, severity, notes)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                current_user["patient_id"],
                payload.log_date,
                payload.symptom_name.strip(),
                payload.severity,
                payload.notes,
            ),
        )
        symptom_id = cursor.lastrowid
        cursor.execute(
            "SELECT * FROM symptom_logs WHERE symptom_id = %s", (symptom_id,)
        )
        created = serialize_row(cursor.fetchone())
    return {"symptom": created}


@router.put("/{symptom_id}")
def update_symptom(
    symptom_id: int,
    payload: SymptomLogCreate,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE symptom_logs
            SET log_date = %s,
                symptom_name = %s,
                severity = %s,
                notes = %s
            WHERE symptom_id = %s AND patient_id = %s
            """,
            (
                payload.log_date,
                payload.symptom_name.strip(),
                payload.severity,
                payload.notes,
                symptom_id,
                current_user["patient_id"],
            ),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symptom record not found.",
            )
        cursor.execute(
            "SELECT * FROM symptom_logs WHERE symptom_id = %s", (symptom_id,)
        )
        updated = serialize_row(cursor.fetchone())
    return {"symptom": updated}


@router.delete("/{symptom_id}")
def delete_symptom(symptom_id: int, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "DELETE FROM symptom_logs WHERE symptom_id = %s AND patient_id = %s",
            (symptom_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symptom record not found.",
            )
    return {"message": "Symptom record deleted."}
