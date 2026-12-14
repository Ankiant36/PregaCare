from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from models.pregnancy_calc import calculate_pregnancy_metrics
from schemas.schemas import PregnancyUpsertRequest

router = APIRouter(prefix="/api/pregnancies", tags=["Pregnancy Tracking"])


@router.get("")
def get_my_pregnancy(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            "SELECT * FROM pregnancies WHERE patient_id = %s",
            (current_user["patient_id"],),
        )
        row = cursor.fetchone()

    if not row:
        return {"pregnancy": None}

    calc = calculate_pregnancy_metrics(row["lmp_date"])
    return {
        "pregnancy": {
            **serialize_row(row),
            "current_week": calc["current_week"],
            "current_day_in_week": calc["current_day_in_week"],
            "days_elapsed": calc["days_elapsed"],
            "days_remaining": calc["days_remaining"],
            "progress_percent": calc["progress_percent"],
            "trimester": calc["trimester"],
            "trimester_label": calc["trimester_label"],
            "estimated_due_date": calc["estimated_due_date"].isoformat(),
            "disclaimer": calc["disclaimer"],
        }
    }


@router.post("", status_code=status.HTTP_201_CREATED)
@router.put("")
def upsert_pregnancy(
    payload: PregnancyUpsertRequest, current_user=Depends(require_patient)
):
    patient_id = current_user["patient_id"]
    calc = calculate_pregnancy_metrics(payload.lmp_date)

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "SELECT pregnancy_id FROM pregnancies WHERE patient_id = %s",
            (patient_id,),
        )
        existing = cursor.fetchone()

        if existing:
            cursor.execute(
                """
                UPDATE pregnancies
                SET lmp_date = %s,
                    estimated_due_date = %s,
                    current_week = %s,
                    trimester = %s,
                    pre_pregnancy_weight_kg = %s,
                    gravida = %s,
                    para = %s,
                    status = %s,
                    notes = %s
                WHERE patient_id = %s
                """,
                (
                    payload.lmp_date,
                    calc["estimated_due_date"],
                    calc["current_week"],
                    calc["trimester"],
                    payload.pre_pregnancy_weight_kg,
                    payload.gravida,
                    payload.para,
                    payload.status,
                    payload.notes,
                    patient_id,
                ),
            )
        else:
            cursor.execute(
                """
                INSERT INTO pregnancies (
                    patient_id, lmp_date, estimated_due_date, current_week,
                    trimester, pre_pregnancy_weight_kg, gravida, para, status, notes
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    patient_id,
                    payload.lmp_date,
                    calc["estimated_due_date"],
                    calc["current_week"],
                    calc["trimester"],
                    payload.pre_pregnancy_weight_kg,
                    payload.gravida,
                    payload.para,
                    payload.status,
                    payload.notes,
                ),
            )

    return get_my_pregnancy(current_user)


@router.delete("")
def delete_pregnancy(current_user=Depends(require_patient)):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            "DELETE FROM pregnancies WHERE patient_id = %s",
            (current_user["patient_id"],),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No pregnancy profile found to delete.",
            )
    return {"message": "Pregnancy profile removed."}
