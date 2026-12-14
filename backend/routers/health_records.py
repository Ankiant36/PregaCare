from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import HealthRecordCreate

router = APIRouter(prefix="/api/health-records", tags=["Health Monitoring"])


@router.get("")
def list_health_records(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT record_id, patient_id, record_date, weight_kg,
                   systolic_bp, diastolic_bp, blood_sugar_mg_dl,
                   heart_rate_bpm, notes, created_at, updated_at
            FROM health_records
            WHERE patient_id = %s
            ORDER BY record_date DESC, record_id DESC
            """,
            (current_user["patient_id"],),
        )
        rows = [serialize_row(row) for row in cursor.fetchall()]
    return {"records": rows}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_health_record(
    payload: HealthRecordCreate, current_user=Depends(require_patient)
):
    if payload.diastolic_bp >= payload.systolic_bp:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Diastolic blood pressure must be lower than systolic blood pressure.",
        )

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO health_records (
                patient_id, record_date, weight_kg, systolic_bp,
                diastolic_bp, blood_sugar_mg_dl, heart_rate_bpm, notes
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                current_user["patient_id"],
                payload.record_date,
                payload.weight_kg,
                payload.systolic_bp,
                payload.diastolic_bp,
                payload.blood_sugar_mg_dl,
                payload.heart_rate_bpm,
                payload.notes,
            ),
        )
        record_id = cursor.lastrowid
        cursor.execute(
            "SELECT * FROM health_records WHERE record_id = %s", (record_id,)
        )
        created = serialize_row(cursor.fetchone())
    return {"record": created}


@router.put("/{record_id}")
def update_health_record(
    record_id: int,
    payload: HealthRecordCreate,
    current_user=Depends(require_patient),
):
    if payload.diastolic_bp >= payload.systolic_bp:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Diastolic blood pressure must be lower than systolic blood pressure.",
        )

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            UPDATE health_records
            SET record_date = %s,
                weight_kg = %s,
                systolic_bp = %s,
                diastolic_bp = %s,
                blood_sugar_mg_dl = %s,
                heart_rate_bpm = %s,
                notes = %s
            WHERE record_id = %s AND patient_id = %s
            """,
            (
                payload.record_date,
                payload.weight_kg,
                payload.systolic_bp,
                payload.diastolic_bp,
                payload.blood_sugar_mg_dl,
                payload.heart_rate_bpm,
                payload.notes,
                record_id,
                current_user["patient_id"],
            ),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Health record not found.",
            )
        cursor.execute(
            "SELECT * FROM health_records WHERE record_id = %s", (record_id,)
        )
        updated = serialize_row(cursor.fetchone())
    return {"record": updated}


@router.delete("/{record_id}")
def delete_health_record(record_id: int, current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "DELETE FROM health_records WHERE record_id = %s AND patient_id = %s",
            (record_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Health record not found.",
            )
    return {"message": "Health record deleted."}
