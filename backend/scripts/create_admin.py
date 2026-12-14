"""
PregaCare – Create Administrator Account Utility
Run from the backend/ directory:
  python scripts/create_admin.py
Or supply environment variables:
  ADMIN_NAME="Dr. Admin" ADMIN_EMAIL="admin@pregacare.edu" ADMIN_PASSWORD="StrongPassword123" python scripts/create_admin.py
"""
import getpass
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from authentication.security import hash_password
from database.connection import get_db_cursor


def main():
    print("=== PregaCare Administrator Account Setup ===")
    full_name = os.getenv("ADMIN_NAME") or input("Admin Full Name: ").strip()
    email = (os.getenv("ADMIN_EMAIL") or input("Admin Email: ").strip()).lower()
    password = os.getenv("ADMIN_PASSWORD") or getpass.getpass("Admin Password (min 8 chars): ")

    if len(full_name) < 2 or "@" not in email or len(password) < 8:
        print("Error: Provide a valid name, email, and password (at least 8 characters).")
        sys.exit(1)

    password_hash = hash_password(password)

    with get_db_cursor(commit=True) as cursor:
        cursor.execute("SELECT user_id, role FROM users WHERE email = %s", (email,))
        existing = cursor.fetchone()
        if existing:
            cursor.execute(
                """
                UPDATE users
                SET full_name = %s, password_hash = %s, role = 'admin', is_active = 1
                WHERE user_id = %s
                """,
                (full_name, password_hash, existing["user_id"]),
            )
            print(f"Updated existing user '{email}' to PregaCare Administrator.")
        else:
            cursor.execute(
                """
                INSERT INTO users (full_name, email, password_hash, role, is_active)
                VALUES (%s, %s, %s, 'admin', 1)
                """,
                (full_name, email, password_hash),
            )
            print(f"Created PregaCare Administrator account '{email}' (user_id={cursor.lastrowid}).")


if __name__ == "__main__":
    main()
