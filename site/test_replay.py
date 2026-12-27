"""Exercise the exact two files offered in the browser and as standalone downloads."""
from pathlib import Path
import sqlite3
import unittest

REPLAY = Path(__file__).resolve().parents[1] / "replay"


class TicketEvidence(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript((REPLAY / "schema.sql").read_text())

    def test_original_cases_and_new_price_states(self):
        rows = self.db.execute((REPLAY / "query.sql").read_text()).fetchall()
        self.assertEqual([r[6] for r in rows[-3:]], ["withdrawn", "conflict", "quoted"])
        self.assertEqual([r[1:6] for r in rows], [
            (2, 2, 3.42, 3.2, 3200), (2, 2, 3.42, None, None),
            (2, 1, None, None, None), (2, 2, 3.78, 3.5, 0),
            (1, 2, 3.15, 2.9, None), (2, 0, None, None, None),
            (2, 1, None, None, None), (2, 1, None, None, None),
            (2, 2, 3.90, None, None),
        ])

    def test_conflicting_quotes_cannot_be_resolved_by_arrival_order(self):
        self.db.execute("INSERT INTO quotes VALUES ('Cedar','g2','A',"
                        "'2026-05-15T17:59:50Z','2026-05-15T17:59:59Z',2.05)")
        row = self.db.execute("SELECT observed_single FROM leg_evidence WHERE case_id=1 AND leg=2")
        self.assertIsNone(row.fetchone()[0])
        # The accepted slip is independent evidence.
        self.assertEqual(self.db.execute("SELECT gross_return_cents FROM ticket_replay WHERE id=1").fetchone(), (3200,))

    def test_timeline_uses_both_clocks_and_preserves_reopen(self):
        for time, status, price in [
            ("18:00:03", "quoted", 1.90), ("18:00:04", "withdrawn", None),
            ("18:00:11", "quoted", 1.92), ("18:00:12", "conflict", None),
            ("18:00:18", "quoted", 2.00), ("19:30:00", "outside pregame", None),
        ]:
            with self.subTest(time=time):
                self.db.execute("UPDATE cases SET decision_utc=? WHERE id=2", ("2026-05-15T"+time+"Z",))
                row = self.db.execute("SELECT quote_state, observed_single FROM leg_evidence WHERE case_id=2 AND leg=2")
                self.assertEqual(row.fetchone(), (status, price))

    def test_repeated_prices_old_updates_and_other_books(self):
        for source, received, price in [("17:59:50","17:59:59",1.9), ("17:59:49","18:00:00",1.2),
                                         ("18:00:01","18:00:00",1.7)]:
            self.db.execute("INSERT INTO quotes VALUES ('Cedar','g2','A',?,?,?)",
                            ("2026-05-15T"+source+"Z", "2026-05-15T"+received+"Z", price))
        query = "SELECT observed_single FROM leg_evidence WHERE case_id=2 AND leg=2"
        self.assertEqual(self.db.execute(query).fetchone(), (1.9,))
        self.db.execute("INSERT INTO quotes VALUES ('Cedar','g2','A',"
                        "'2026-05-15T17:59:50Z','2026-05-15T18:00:00Z',NULL)")
        self.assertEqual(self.db.execute(query).fetchone(), (None,))

    def test_half_second_changes_the_evidence(self):
        # A whole second sorts AFTER a later fraction if compared as raw ISO text.
        self.db.execute("""UPDATE quotes SET seen_utc='2026-05-15T17:59:53.500Z'
                        WHERE game='g2' AND book='Cedar' AND side='A'
                        AND source_utc='2026-05-15T17:59:50Z'""")
        for fraction, count in [("", 1), (".499999", 1), (".5", 2), (".5000", 2), (".501", 2)]:
            with self.subTest(fraction=fraction):
                self.db.execute("UPDATE cases SET decision_utc=? WHERE id=3",
                                ("2026-05-15T17:59:53" + fraction + "Z",))
                self.assertEqual(self.db.execute(
                    "SELECT singles_known, gross_return_cents FROM ticket_replay WHERE id=3"
                ).fetchone(), (count, None))

    def test_source_order_and_equivalent_precision(self):
        query = "SELECT quote_state, observed_single FROM leg_evidence WHERE case_id=2 AND leg=2"
        for stamp, price, expected in [
            ("17:59:50.000", 1.92, ("conflict", None)),
            ("17:59:50.001", 1.94, ("quoted", 1.94)),
            ("17:59:50.0010", 1.95, ("conflict", None)),
            ("18:00:00.001", 1.96, ("conflict", None)),
        ]:
            self.db.execute("INSERT INTO quotes VALUES ('Cedar','g2','A',?,?,?)",
                            ("2026-05-15T" + stamp + "Z", "2026-05-15T18:00:00Z", price))
            self.assertEqual(self.db.execute(query).fetchone(), expected)

    def test_kickoff_boundary_with_mixed_precision(self):
        query = "SELECT quote_state FROM leg_evidence WHERE case_id=2 AND leg=1"
        self.db.execute("UPDATE cases SET decision_utc='2026-05-15T19:00:00.000Z' WHERE id=2")
        self.assertEqual(self.db.execute(query).fetchone(), ("outside pregame",))
        self.db.execute("UPDATE games SET kickoff='2026-05-15T19:00:00.001Z' WHERE id='g1'")
        self.assertEqual(self.db.execute(query).fetchone(), ("quoted",))

    def test_unmatched_ticket_stays_in_denominator(self):
        self.db.execute("DELETE FROM legs WHERE case_id=1")
        self.assertEqual(self.db.execute(
            "SELECT results_known,singles_known,gross_return_cents FROM ticket_replay WHERE id=1"
        ).fetchone(), (0, 0, None))

    def test_worked_example_demonstrates_the_lookahead(self):
        article = (REPLAY.parent / "historical-parlay-replay.md").read_text()
        section = article.split("## Half a second", 1)[1]
        sql = section.split("```sql\n", 1)[1].split("```", 1)[0]
        self.assertEqual(self.db.execute(sql).fetchall(), [
            ("2026-05-15T17:59:53Z", "2026-05-15T17:59:53.500Z", 1.9, 1, None)
        ])
