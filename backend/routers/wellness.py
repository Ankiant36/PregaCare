from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from authentication.security import get_current_user
from database.connection import get_db_cursor, serialize_row

router = APIRouter(prefix="/api/wellness", tags=["Pregnancy Wellness Guide"])


@router.get("/guides")
def list_weekly_guides(
    trimester: Optional[int] = Query(default=None, ge=1, le=3),
    week: Optional[int] = Query(default=None, ge=1, le=40),
    current_user=Depends(get_current_user),
):
    with get_db_cursor() as cursor:
        if week is not None:
            cursor.execute(
                "SELECT * FROM weekly_guides WHERE week_number = %s",
                (week,),
            )
        elif trimester is not None:
            cursor.execute(
                "SELECT * FROM weekly_guides WHERE trimester = %s ORDER BY week_number ASC",
                (trimester,),
            )
        else:
            cursor.execute("SELECT * FROM weekly_guides ORDER BY week_number ASC")
        rows = [serialize_row(r) for r in cursor.fetchall()]

    return {
        "guides": rows,
        "medical_disclaimer": (
            "Educational Content Only: PregaCare wellness guides provide general prenatal "
            "information and do not constitute medical diagnosis or replace consultation "
            "with a licensed obstetrician or healthcare provider."
        ),
    }


@router.get("/guides/{week_number}")
def get_week_guide(week_number: int, current_user=Depends(get_current_user)):
    if week_number < 1 or week_number > 40:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Week number must be between 1 and 40.",
        )

    with get_db_cursor() as cursor:
        cursor.execute(
            "SELECT * FROM weekly_guides WHERE week_number = %s",
            (week_number,),
        )
        row = cursor.fetchone()
        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Weekly guide not found.",
            )
    return {
        "guide": serialize_row(row),
        "medical_disclaimer": (
            "Educational Content Only: Always consult a licensed healthcare provider "
            "for personalized medical advice."
        ),
    }
