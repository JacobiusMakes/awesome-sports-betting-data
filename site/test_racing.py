"""Check the downloadable back-offer example against later market updates."""
import sqlite3
import unittest
from pathlib import Path

SQL = (Path(__file__).resolve().parents[1] / "racing/race-card.sql").read_text(encoding="utf-8")


class RaceCardTest(unittest.TestCase):
    def replay(self, sql=SQL):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        return {i: (book, price, decision) for i, book, price, decision in db.execute(sql)}

    def update(self, time, status, price, places=3):
        end = "'open', 2.40)"
        self.assertEqual(SQL.count(end), 1)
        row = f"(8, 'B', 'NQ-R4', 'R07', 'PLACE', {places}, '{time}', '{status}', {price})"
        return self.replay(SQL.replace(end, end + ",\n      " + row))

    def test_missing_identity_or_price(self):
        for val in ("NULL", "''"):
            with self.subTest(value=val):
                rows = self.replay(SQL.replace("'B', 'NQ-R4'", "'B', " + val))
                self.assertNotEqual(rows[2][2], "match")
        for price in ("NULL", "'bad'", "1.0"):
            rows = self.replay(SQL.replace("'open', 2.00", "'open', " + price))
            self.assertNotEqual(rows[2][2], "match")

    def test_latest_state_at_cutoff(self):
        self.assertEqual(self.replay()[2], ("B", 2, "match"))
        rows = self.update("2026-09-12T14:04:00Z", "open", 2.15)
        self.assertEqual(rows[8], ("B", 2.15, "match"))
        self.assertIsNone(rows[2][1])
        for time in ("2026-09-12T14:03:20Z", "2026-09-12T14:03:55Z", "unknown"):
            with self.subTest(time=time):
                rows = self.update(time, "suspended", "NULL")
                self.assertFalse(any(r[2] == "match" for r in rows.values()))
                self.assertIsNone(rows[2][1])

    def test_future_and_unrelated_updates(self):
        for time, places in (("14:04:01", 3), ("14:03:58", 2)):
            rows = self.update("2026-09-12T" + time + "Z", "suspended", "NULL", places)
            self.assertEqual(rows[2], ("B", 2, "match"))
