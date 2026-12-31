"""Run the downloadable player-points query against its own example and variants."""

import sqlite3
import unittest
from pathlib import Path


SQL = (Path(__file__).resolve().parents[1] / "trial/player-points.sql").read_text(encoding="utf-8")
# Keep the distributed aggregation and classification intact in every variant.
SAMPLE, PAIRING = SQL.split("\npaired AS (", 1)


class TrialTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA query_only = ON")
        self.db.row_factory = sqlite3.Row

    def variant(self, select):
        source = SAMPLE.replace("quotes AS (", "original AS (")
        return self.db.execute(source + "\nquotes AS (" + select + "),\npaired AS (" + PAIRING).fetchall()

    def change_later(self, field, replacement):
        query = SAMPLE + "\nq AS (SELECT * FROM quotes) SELECT * FROM q"
        columns = [c[0] for c in self.db.execute(query).description]
        self.assertIn(field, columns)
        changed = f"CASE WHEN snapshot = 'later' THEN {replacement} ELSE {field} END AS {field}"
        projection = ", ".join(changed if c == field else c for c in columns)
        return self.variant("SELECT " + projection + " FROM original")

    def test_incomplete_identity_on_both_pages(self):
        for field, value in (("game_date", "NULL"), ("game_date", "'invalid'"), ("player", "NULL"), ("book", "''"), ("period", "'  '"),
                             ("line", "NULL"), ("line", "22.25"), ("side", "'back'"),
                             ("event_id", "NULL"), ("selection_id", "''")):
            with self.subTest(field=field):
                columns = [c[0] for c in self.db.execute(SAMPLE + "\nq AS (SELECT * FROM quotes) SELECT * FROM q").description]
                projection = ", ".join(f"{value} AS {c}" if c == field else c for c in columns)
                rows = self.variant("SELECT " + projection + " FROM original WHERE line = 22.5 AND side = 'over'")
                self.assertEqual(len(rows), 1)
                self.assertEqual(rows[0]["status"], "ambiguous")
                self.assertIsNone(rows[0]["profit_change_per_100"])

    def test_malformed_later_time(self):
        for value in ("'missing'", "'2026-02-30T14:00:00Z'", "'2026-12-18 16:00:00'"):
            with self.subTest(value=value):
                row = self.change_later("updated_utc", value)[0]
                self.assertEqual(row["status"], "ambiguous")
                self.assertIsNone(row["profit_change_per_100"])

    def test_naive_join_invents_pairs(self):
        naive = self.db.execute(SAMPLE + """
            naive AS (
              SELECT * FROM quotes AS a JOIN quotes AS b USING (event_id, player, book)
              WHERE a.snapshot = 'earlier' AND b.snapshot = 'later'
            )
            SELECT count(*) FROM naive
        """).fetchone()[0]
        self.assertEqual(naive, 8)
        rows = self.db.execute(SQL).fetchall()
        self.assertEqual([(r["line"], r["side"], r["earlier_price"], r["later_price"], r["status"])
                          for r in rows], [
            (22.5, "over", -105, -120, "changed"),
            (22.5, "under", -115, -115, "same_price"),
            (23.5, "over", None, 110, "later_only"),
            (23.5, "under", None, -115, "later_only"),
        ])
        self.assertEqual(rows[0]["earlier_id"], "example-A")
        self.assertEqual(rows[2]["later_id"], "example-B")
        self.assertEqual(self.db.total_changes, 0)

    def test_even_money_is_one_payout_in_either_direction(self):
        for first, last in [(-100, 100), (100, -100)]:
            for clock in ['2026-12-17T15:00:00Z', '2026-12-18T16:00:00Z']:
                variant = SQL.replace("-105,", f"{first},").replace("-120,", f"{last},")
                row = self.db.execute(variant.replace("2026-12-18T16:00:00Z", clock)).fetchone()
                self.assertEqual(row["status"], "same_price")
                self.assertEqual((row["earlier_price"], row["later_price"]), (first, last))
                self.assertEqual(row["profit_change_per_100"], 0)

    def test_only_matched_prices_have_a_payout_comparison(self):
        rows = self.db.execute(SQL).fetchall()
        self.assertEqual([r["profit_change_per_100"] for r in rows], [-11.9, 0, None, None])
        for field, value in [("american", "0"), ("american", "-99"), ("american", "'off'"),
                             ("american", "102.5"), ("american", "101000000"),
                             ("updated_utc", "NULL"), ("selection_id", "'other'")]:
            with self.subTest(field=field, value=value):
                row = self.change_later(field, value)[0]
                self.assertEqual(row["status"], "ambiguous")
                self.assertIsNone(row["profit_change_per_100"])

    def test_genuine_moves_near_even_money(self):
        for first, last, delta in [(-101, 100, 0.99), (100, -101, -0.99), (-100, 101, 1)]:
            variant = SQL.replace("-105,", f"{first},").replace("-120,", f"{last},")
            row = self.db.execute(variant).fetchone()
            self.assertEqual(row["status"], "changed")
            self.assertEqual(row["profit_change_per_100"], delta)

    def test_missing_second_observation(self):
        rows = self.variant("SELECT * FROM original WHERE snapshot = 'earlier'")
        self.assertEqual([r["status"] for r in rows], ["earlier_only", "earlier_only"])
        self.assertTrue(all(r["later_price"] is None for r in rows))

    def test_duplicate_side_is_ambiguous_without_discarding_other_sides(self):
        for snapshot in ("earlier", "later"):
            with self.subTest(snapshot=snapshot):
                rows = self.variant(f"""
                    SELECT * FROM original UNION ALL SELECT * FROM original
                    WHERE snapshot = '{snapshot}' AND side = 'over' AND line = 22.5
                """)
                self.assertEqual([r["status"] for r in rows],
                                 ["ambiguous", "same_price", "later_only", "later_only"])
                for field in ("price", "id", "utc"):
                    self.assertIsNone(rows[0][snapshot + "_" + field])

    def test_unreliable_price_change(self):
        for field, replacement in [
            ("selection_id", "'another-id'"), ("selection_id", "NULL"),
            ("updated_utc", "'2026-12-17T14:59:59Z'"),
            ("updated_utc", "'2026-12-17T15:00:00Z'"),
            ("updated_utc", "NULL"), ("american", "NULL"),
        ]:
            with self.subTest(field=field, replacement=replacement):
                rows = self.change_later(field, replacement)
                self.assertEqual(rows[0]["status"], "ambiguous")

    def test_identity_changes_keep_the_two_observations_separate(self):
        for key in ("event_id", "game_date", "home", "away", "book", "player", "market", "period"):
            with self.subTest(key=key):
                rows = self.change_later(key, "'2026-12-19'" if key == "game_date" else "'other'")
                self.assertCountEqual([r["status"] for r in rows], ["earlier_only"] * 2 + ["later_only"] * 4)


if __name__ == "__main__":
    unittest.main()
