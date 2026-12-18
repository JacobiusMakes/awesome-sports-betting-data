"""Stage the public directory and its guides for MkDocs from their canonical Markdown."""
from pathlib import Path
from shutil import copyfile
from catalog import write_downloads

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / ".pages-input"
DEST.mkdir(exist_ok=True)
source = (ROOT / "readme.md").read_text()
title, sep, body = source.partition("\n")
if not sep or not title.startswith("# Awesome Sports Betting Data "):
    raise ValueError("The README directory title has changed.")
(DEST / "index.md").write_text("# Sports Betting Data Directory\n" + body)
write_downloads(source, DEST / "downloads")
copyfile(ROOT / "site" / "catalog-finder.js", DEST / "catalog-finder.js")
copyfile(ROOT / "site" / "feed-budget.js", DEST / "feed-budget.js")
copyfile(ROOT / "site" / "vendor-prop-trial.js", DEST / "vendor-prop-trial.js")
for name in ("vendor-prop-trial.md", "horse-racing-data.md", "historical-parlay-replay.md", "compare-odds-feeds.md", "sports-api-timing-history.md", "download-directory.md", "feed-trial-worksheet.txt", "contributing.md", "code-of-conduct.md"):
    copyfile(ROOT / name, DEST / name)
copyfile(ROOT / "site" / "a5f22ba9b7294a21ad19f00a3d0be9fb.txt", DEST / "a5f22ba9b7294a21ad19f00a3d0be9fb.txt")

(DEST / "trial").mkdir(exist_ok=True)
copyfile(ROOT / "trial" / "player-points.sql", DEST / "trial" / "player-points.sql")

(DEST / "racing").mkdir(exist_ok=True)
copyfile(ROOT / "racing" / "race-card.sql", DEST / "racing" / "race-card.sql")

(DEST / "replay").mkdir(exist_ok=True)
for name in ("schema.sql", "query.sql"):
    copyfile(ROOT / "replay" / name, DEST / "replay" / name)

(DEST / "cards").mkdir(exist_ok=True)
for name in ("historical-parlay-replay.png", "compare-odds-feeds.png"):
    copyfile(ROOT / "site" / "cards" / name, DEST / "cards" / name)
