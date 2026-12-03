"""Build portable versions of the published resource list from its canonical README."""
import csv
import json
import re
import sqlite3
from pathlib import Path

FIELDS = ("category", "subcategory", "name", "url", "description")
ENTRY = re.compile(r"^- \[([^\]]+)\]\((https?://[^\s]+)\) - (.+)$")


def read_resources(source):
    category = subcategory = ""
    rows = []
    for number, line in enumerate(source.splitlines(), 1):
        if line.startswith("## "):
            category = line[3:].strip()
            subcategory = ""
        elif line.startswith("### "):
            subcategory = line[4:].strip()
        elif category and category not in {"Contents", "Disclosure"} and line.startswith("- "):
            entry = ENTRY.fullmatch(line)
            if not entry:
                raise ValueError(f"Invalid directory entry on README line {number}")
            name, url, description = entry.groups()
            rows.append(dict(zip(FIELDS, (category, subcategory, name, url, description))))
    if not rows:
        raise ValueError("The README contains no directory entries")
    return rows


def write_downloads(source, destination: Path):
    rows = read_resources(source)
    destination.mkdir(exist_ok=True)
    (destination / "catalog.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with (destination / "catalog.csv").open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream)
        writer.writerow(FIELDS)
        for row in rows:
            # A spreadsheet should open contributed text as a label, even if it begins with a formula marker.
            writer.writerow("'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value for value in row.values())

    path = destination / "catalog.sqlite"
    with sqlite3.connect(path) as db:
        db.execute("DROP TABLE IF EXISTS resources")
        db.execute("""CREATE TABLE resources (
            category TEXT NOT NULL, subcategory TEXT NOT NULL, name TEXT NOT NULL,
            url TEXT NOT NULL, description TEXT NOT NULL
        )""")
        db.executemany("INSERT INTO resources VALUES (:category, :subcategory, :name, :url, :description)", rows)
    db.close()
