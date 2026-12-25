from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import require_patient
from database.connection import get_db_cursor, serialize_row
from schemas.schemas import MentalHealthCheckInCreate, MentalHealthCheckInPatch

router = APIRouter(prefix="/api/mental-health", tags=["Mental Health Support"])


def _build_support_guidance(entry: dict | None) -> dict:
    """Return simple non-diagnostic next-step guidance from the latest check-in."""
    if not entry:
        return {
            "needs_extra_support": False,
            "recommended_action": "Log a daily check-in to track your mood and stress.",
        }

    if entry.get("stress_level") == "high" or entry.get("mood") in (
        "anxious",
        "overwhelmed",
    ):
        return {
            "needs_extra_support": True,
            "recommended_action": (
                "Try a short guided breathing exercise and consider speaking with "
                "your doctor or a qualified counselor if these feelings continue."
            ),
        }

    return {
        "needs_extra_support": False,
        "recommended_action": "Keep up restful sleep, hydration, and calm daily habits.",
    }


@router.get("", summary="List patient mental health check-ins")
def list_check_ins(current_user=Depends(require_patient)):
    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT checkin_id, patient_id, check_in_date, mood,
                   stress_level, sleep_hours, notes, created_at, updated_at
            FROM mental_health_logs
            WHERE patient_id = %s
            ORDER BY check_in_date DESC, checkin_id DESC
            """,
            (current_user["patient_id"],),
        )
        rows = [serialize_row(row) for row in cursor.fetchall()]

    latest = rows[0] if rows else None
    return {
        "check_ins": rows,
        "support_guidance": _build_support_guidance(latest),
    }


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create a new mental health check-in",
)
def create_check_in(
    payload: MentalHealthCheckInCreate,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO mental_health_logs (
                patient_id, check_in_date, mood, stress_level, sleep_hours, notes
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                current_user["patient_id"],
                payload.check_in_date,
                payload.mood,
                payload.stress_level,
                payload.sleep_hours,
                payload.notes.strip() if payload.notes else None,
            ),
        )
        checkin_id = cursor.lastrowid
        cursor.execute(
            "SELECT * FROM mental_health_logs WHERE checkin_id = %s",
            (checkin_id,),
        )
        created = serialize_row(cursor.fetchone())

    return {
        "check_in": created,
        "support_guidance": _build_support_guidance(created),
    }


@router.patch(
    "/{checkin_id}",
    summary="Partially update a mental health check-in",
)
def patch_check_in(
    checkin_id: int,
    payload: MentalHealthCheckInPatch,
    current_user=Depends(require_patient),
):
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one field to update.",
        )

    allowed_columns = {"check_in_date", "mood", "stress_level", "sleep_hours", "notes"}
    set_clauses = []
    values = []

    for column, value in updates.items():
        if column not in allowed_columns:
            continue
        if column == "notes" and isinstance(value, str):
            value = value.strip() or None
        set_clauses.append(f"{column} = %s")
        values.append(value)

    if not set_clauses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid fields provided for update.",
        )

    values.extend([checkin_id, current_user["patient_id"]])

    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            f"""
            UPDATE mental_health_logs
            SET {", ".join(set_clauses)}
            WHERE checkin_id = %s AND patient_id = %s
            """,
            tuple(values),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Mental health check-in not found.",
            )
        cursor.execute(
            "SELECT * FROM mental_health_logs WHERE checkin_id = %s",
            (checkin_id,),
        )
        updated = serialize_row(cursor.fetchone())

    return {
        "check_in": updated,
        "support_guidance": _build_support_guidance(updated),
    }


@router.delete(
    "/{checkin_id}",
    summary="Delete a mental health check-in",
)
def delete_check_in(
    checkin_id: int,
    current_user=Depends(require_patient),
):
    with get_db_cursor(commit=True) as cursor:
        cursor.execute(
            """
            DELETE FROM mental_health_logs
            WHERE checkin_id = %s AND patient_id = %s
            """,
            (checkin_id, current_user["patient_id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Mental health check-in not found.",
            )

    return {"message": "Mental health check-in deleted."}
