import csv
import hashlib
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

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

    def test_package_identifies_the_delivered_csv_after_a_rebuild(self):
        source = "## Tools\n- [A, B](https://example.org/) - Édition one.\n"
        with tempfile.TemporaryDirectory() as folder:
            dest = Path(folder)
            zip_path = dest / "sports-data-directory.zip"
            write_downloads(source, dest)
            original = zip_path.read_bytes()
            write_downloads(source, dest)
            self.assertEqual(zip_path.read_bytes(), original)
            write_downloads(source.replace("one", "two"), dest)
            self.assertNotEqual(zip_path.read_bytes(), original)
            with ZipFile(zip_path) as archive:
                self.assertEqual(archive.namelist(), ["datapackage.json", "catalog.csv"])
                csv_bytes = archive.read("catalog.csv")
                metadata = archive.read("datapackage.json")
            self.assertEqual(csv_bytes, (dest / "catalog.csv").read_bytes())
            self.assertEqual(metadata, (dest / "datapackage.json").read_bytes())
            resource, = json.loads(metadata)["resources"]
            self.assertEqual(resource["hash"], "sha256:" + hashlib.sha256(csv_bytes).hexdigest())
            self.assertEqual(resource["bytes"], len(csv_bytes))
            self.assertEqual(resource["rows"], 1)
            self.assertEqual([f["name"] for f in resource["schema"]["fields"]], list(FIELDS))

    def test_changed_entry_format_stops_build(self):
        with self.assertRaisesRegex(ValueError, "line 2"):
            read_resources("## Tools\n- [Missing description](https://example.org)")
