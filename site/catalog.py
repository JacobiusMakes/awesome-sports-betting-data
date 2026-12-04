"""Build portable versions of the published resource list from its canonical README."""
import csv
import hashlib
import json
import re
import sqlite3
from pathlib import Path
from zipfile import ZipFile, ZipInfo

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

    write_data_package(destination, len(rows))

    path = destination / "catalog.sqlite"
    with sqlite3.connect(path) as db:
        db.execute("DROP TABLE IF EXISTS resources")
        db.execute("""CREATE TABLE resources (
            category TEXT NOT NULL, subcategory TEXT NOT NULL, name TEXT NOT NULL,
            url TEXT NOT NULL, description TEXT NOT NULL
        )""")
        db.executemany("INSERT INTO resources VALUES (:category, :subcategory, :name, :url, :description)", rows)
    db.close()


def write_data_package(destination: Path, row_count: int):
    csv_path = destination / "catalog.csv"
    contents = csv_path.read_bytes()
    descriptions = {
        "category": "Directory section containing this entry.",
        "subcategory": "Subheading within the section, or blank for a section-level entry.",
        "name": "Resource name as displayed in the spreadsheet export.",
        "url": "Publisher or project URL listed for this resource.",
        "description": "Editorial description of the linked resource.",
    }
    fields = [
        {"name": name, "type": "string", "description": descriptions[name],
         "constraints": {"required": name != "subcategory"}}
        for name in FIELDS
    ]
    descriptor = {
        "profile": "tabular-data-package",
        "name": "sports-betting-data-directory",
        "title": "Sports Betting Data Directory",
        "description": "A catalog of resources. The CC0 dedication covers the directory listings. Each linked resource has its own terms.",
        "homepage": "https://jacobiusmakes.github.io/awesome-sports-betting-data/download-directory/",
        "licenses": [{"name": "CC0-1.0", "path": "https://creativecommons.org/publicdomain/zero/1.0/"}],
        "resources": [{
            "profile": "tabular-data-resource",
            "name": "resources",
            "path": csv_path.name,
            "format": "csv",
            "encoding": "utf-8",
            "bytes": len(contents),
            "hash": "sha256:" + hashlib.sha256(contents).hexdigest(),
            "rows": row_count,
            "schema": {"fields": fields},
        }],
    }
    metadata = (json.dumps(descriptor, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    (destination / "datapackage.json").write_bytes(metadata)
    # Fixed member timestamps keep an identical CSV and descriptor reproducible.
    with ZipFile(destination / "sports-data-directory.zip", "w") as archive:
        archive.writestr(ZipInfo("datapackage.json"), metadata)
        archive.writestr(ZipInfo(csv_path.name), contents)
