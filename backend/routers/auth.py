from fastapi import APIRouter, Depends, HTTPException, status

from authentication.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from database.connection import get_db_cursor
from schemas.schemas import LoginRequest, RegisterPatientRequest

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_patient(payload: RegisterPatientRequest):
    email = payload.email.lower().strip()
    password_hash = hash_password(payload.password)

    with get_db_cursor(commit=True) as cursor:
        cursor.execute("SELECT user_id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )

        cursor.execute(
            """
            INSERT INTO users (full_name, email, password_hash, role, is_active)
            VALUES (%s, %s, %s, 'patient', 1)
            """,
            (payload.full_name.strip(), email, password_hash),
        )
        user_id = cursor.lastrowid

        cursor.execute(
            """
            INSERT INTO patients (user_id, date_of_birth, phone, blood_group)
            VALUES (%s, %s, %s, %s)
            """,
            (user_id, payload.date_of_birth, payload.phone, payload.blood_group),
        )
        patient_id = cursor.lastrowid

    token = create_access_token(user_id=user_id, email=email, role="patient")
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "user_id": user_id,
            "patient_id": patient_id,
            "full_name": payload.full_name.strip(),
            "email": email,
            "role": "patient",
        },
    }


@router.post("/login")
def login_user(payload: LoginRequest):
    email = payload.email.lower().strip()

    with get_db_cursor() as cursor:
        cursor.execute(
            """
            SELECT u.user_id, u.full_name, u.email, u.password_hash, u.role, u.is_active,
                   p.patient_id
            FROM users u
            LEFT JOIN patients p ON p.user_id = u.user_id
            WHERE u.email = %s
            """,
            (email,),
        )
        user = cursor.fetchone()

    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is currently deactivated. Contact an administrator.",
        )

    if payload.expected_role and user["role"] != payload.expected_role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This account does not have {payload.expected_role} access.",
        )

    token = create_access_token(
        user_id=user["user_id"], email=user["email"], role=user["role"]
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "user_id": user["user_id"],
            "patient_id": user["patient_id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
        },
    }


@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "user_id": current_user["user_id"],
        "patient_id": current_user["patient_id"],
        "full_name": current_user["full_name"],
        "email": current_user["email"],
        "role": current_user["role"],
    }
