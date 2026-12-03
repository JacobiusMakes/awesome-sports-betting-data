import csv
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from catalog import FIELDS, read_resources, write_downloads


class CatalogTest(unittest.TestCase):
    def test_downloads_preserve_entries_and_hierarchy(self):
        source = """## Contents
- [Books](#books)
## Reading
### Books
- [A, B](https://example.org/books) - One book, two authors.
## Tools
- [+Desk](https://example.org/desk) - An editor’s checklist.
## Disclosure
- A note about the maintainer.
"""
        expected = [
            ("Reading", "Books", "A, B", "https://example.org/books", "One book, two authors."),
            ("Tools", "", "+Desk", "https://example.org/desk", "An editor’s checklist."),
        ]
        with tempfile.TemporaryDirectory() as folder:
            dest = Path(folder)
            for _ in range(2):
                write_downloads(source, dest)
            rows = json.loads((dest / "catalog.json").read_text(encoding="utf-8"))
            self.assertEqual([tuple(row[key] for key in FIELDS) for row in rows], expected)
            with sqlite3.connect(dest / "catalog.sqlite") as db:
                self.assertEqual(db.execute("SELECT * FROM resources ORDER BY rowid").fetchall(), expected)
            db.close()
            with (dest / "catalog.csv").open(encoding="utf-8", newline="") as stream:
                result = list(csv.reader(stream))
            self.assertEqual(result, [list(FIELDS), list(expected[0]), ["Tools", "", "'+Desk", *expected[1][3:]]])

    def test_changed_entry_format_stops_build(self):
        with self.assertRaisesRegex(ValueError, "line 2"):
            read_resources("## Tools\n- [Missing description](https://example.org)")
