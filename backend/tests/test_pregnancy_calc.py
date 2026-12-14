from datetime import date
import os
import sys
import unittest

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.pregnancy_calc import calculate_pregnancy_metrics


class PregnancyCalcTests(unittest.TestCase):
    def test_naegele_edd_and_trimester_1(self):
        lmp = date(2026, 1, 1)
        ref = date(2026, 2, 12)  # 42 days = 6 weeks -> Week 7, Trimester 1
        result = calculate_pregnancy_metrics(lmp, reference_date=ref)
        self.assertEqual(result["estimated_due_date"], date(2026, 10, 8))
        self.assertEqual(result["current_week"], 7)
        self.assertEqual(result["trimester"], 1)
        self.assertEqual(result["progress_percent"], 15.0)

    def test_trimester_2_and_3_boundaries(self):
        lmp = date(2026, 1, 1)
        # 140 days = 20 weeks -> Week 21, Trimester 2 (50% of 280 days)
        t2 = calculate_pregnancy_metrics(lmp, reference_date=date(2026, 5, 21))
        self.assertEqual(t2["trimester"], 2)
        self.assertEqual(t2["progress_percent"], 50.0)

        # 210 days = 30 weeks -> Week 31, Trimester 3
        t3 = calculate_pregnancy_metrics(lmp, reference_date=date(2026, 7, 30))
        self.assertEqual(t3["trimester"], 3)
        self.assertEqual(t3["days_remaining"], 70)


if __name__ == "__main__":
    unittest.main()
