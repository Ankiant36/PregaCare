from contextlib import contextmanager
from datetime import date, datetime, time, timedelta
import os
from typing import Any, Dict, Generator, Optional

from dotenv import load_dotenv
from fastapi import HTTPException, status
import mysql.connector
from mysql.connector import Error as MySQLError
from mysql.connector import pooling

load_dotenv()

_pool: Optional[pooling.MySQLConnectionPool] = None


def get_db_pool() -> pooling.MySQLConnectionPool:
    global _pool
    if _pool is None:
        db_host = os.getenv("DB_HOST", "127.0.0.1")
        db_port = int(os.getenv("DB_PORT", "3306"))
        db_user = os.getenv("DB_USER", "root")
        db_password = os.getenv("DB_PASSWORD", "")
        db_name = os.getenv("DB_NAME", "pregacare_db")

        try:
            _pool = pooling.MySQLConnectionPool(
                pool_name="pregacare_pool",
                pool_size=10,
                pool_reset_session=True,
                host=db_host,
                port=db_port,
                user=db_user,
                password=db_password,
                database=db_name,
                charset="utf8mb4",
                collation="utf8mb4_unicode_ci",
                autocommit=False,
            )
        except MySQLError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"MySQL connection pool initialization failed: {exc.msg}",
            ) from exc
    return _pool


@contextmanager
def get_db_cursor(
    commit: bool = False, dictionary: bool = True
) -> Generator[Any, None, None]:
    """Yields a MySQL cursor with automatic commit/rollback and pool return."""
    pool = get_db_pool()
    conn = None
    cursor = None
    try:
        conn = pool.get_connection()
        cursor = conn.cursor(dictionary=dictionary)
        yield cursor
        if commit:
            conn.commit()
    except HTTPException:
        if conn:
            conn.rollback()
        raise
    except mysql.connector.IntegrityError as exc:
        if conn:
            conn.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Database integrity error: {exc.msg}",
        ) from exc
    except MySQLError as exc:
        if conn:
            conn.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {exc.msg}",
        ) from exc
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


def serialize_row(row: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Converts MySQL date, datetime, timedelta, and Decimal types to JSON-safe values."""
    if row is None:
        return None
    cleaned: Dict[str, Any] = {}
    for key, value in row.items():
        if isinstance(value, datetime):
            cleaned[key] = value.isoformat()
        elif isinstance(value, date):
            cleaned[key] = value.isoformat()
        elif isinstance(value, timedelta):
            total_seconds = int(value.total_seconds())
            hours = (total_seconds // 3600) % 24
            minutes = (total_seconds % 3600) // 60
            seconds = total_seconds % 60
            cleaned[key] = f"{hours:02d}:{minutes:02d}:{seconds:02d}"
        elif isinstance(value, time):
            cleaned[key] = value.strftime("%H:%M:%S")
        elif hasattr(value, "__float__") and type(value).__name__ == "Decimal":
            cleaned[key] = float(value)
        else:
            cleaned[key] = value
    return cleaned
