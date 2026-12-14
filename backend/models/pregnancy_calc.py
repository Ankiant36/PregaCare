from datetime import date, timedelta
from typing import Dict


def calculate_pregnancy_metrics(lmp_date: date, reference_date: date | None = None) -> Dict:
    """
    Calculates standard gestational metrics from Last Menstrual Period (LMP)
    using Naegele's Rule (EDD = LMP + 280 days / 40 weeks).
    All calculated dates are labeled as estimates and are not clinical diagnoses.
    """
    today = reference_date or date.today()
    estimated_due_date = lmp_date + timedelta(days=280)
    days_elapsed = (today - lmp_date).days

    if days_elapsed < 0:
        days_elapsed = 0

    raw_week = days_elapsed // 7 + 1 if days_elapsed < 280 else 40
    current_week = max(1, min(42, raw_week))
    current_day_in_week = days_elapsed % 7
    days_remaining = max(0, (estimated_due_date - today).days)
    progress_percent = round(min(100.0, max(0.0, (days_elapsed / 280.0) * 100.0)), 1)

    if current_week <= 12:
        trimester = 1
        trimester_label = "First Trimester (Weeks 1–12)"
    elif current_week <= 27:
        trimester = 2
        trimester_label = "Second Trimester (Weeks 13–27)"
    else:
        trimester = 3
        trimester_label = "Third Trimester (Weeks 28–40)"

    return {
        "lmp_date": lmp_date,
        "estimated_due_date": estimated_due_date,
        "current_week": min(current_week, 45),
        "current_day_in_week": current_day_in_week,
        "days_elapsed": days_elapsed,
        "days_remaining": days_remaining,
        "progress_percent": progress_percent,
        "trimester": trimester,
        "trimester_label": trimester_label,
        "disclaimer": (
            "Estimated delivery date and gestational age are calculated from LMP using "
            "Naegele's standard 280-day formula for informational tracking only."
        ),
    }
