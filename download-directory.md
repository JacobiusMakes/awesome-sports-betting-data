# Download the sports-data directory

Building a shortlist of odds feeds, searching for historical results or putting together a reading list? Each download contains one row per entry in the [public directory](index.md), in the same order as the original list.

[Download CSV](downloads/catalog.csv) · [Download JSON](downloads/catalog.json) · [Download SQLite](downloads/catalog.sqlite)

[Browse prediction-market APIs in Datasette Lite](https://lite.datasette.io/?url=https%3A%2F%2Fjacobiusmakes.github.io%2Fawesome-sports-betting-data%2Fdownloads%2Fcatalog.sqlite#/catalog/resources?category=Prediction+Market+APIs). It opens the SQLite download in your browser with a category filter applied. Clear the filter to see the whole directory. Select a resource’s URL to visit its publisher.

## Search the directory

When is a $30 feed cheaper than a $20 feed? <a rel="noreferrer" href="../compare-odds-feeds/#feed-trial-cost">Compare the cost of 1,000 usable results</a> with your own trial numbers or the fictional example.

[Try football in Historical Datasets](?term=football&category=Historical%20Datasets#search-the-directory) or [find sources that mention rosters](?term=rosters#search-the-directory). Search results link directly to each publisher.

<div id="catalog-finder" data-catalog="../downloads/catalog.json">
  <form hidden action="#search-the-directory" method="get">
    <div class="row g-2 align-items-end mb-2">
      <div class="col-sm-5">
        <label class="form-label" for="catalog-query">Name, topic or publisher</label>
        <input class="form-control" type="search" id="catalog-query" name="term">
      </div>
      <div class="col-sm-5">
        <label class="form-label" for="catalog-category">Category</label>
        <select class="form-select" id="catalog-category" name="category">
          <option value="">All categories</option>
        </select>
      </div>
      <div class="col-sm-2">
        <button class="btn btn-primary" type="submit">Search</button>
      </div>
    </div>
  </form>
  <p role="status" aria-live="polite"></p>
  <p class="catalog-export" hidden><a download="sports-data-shortlist.csv">Download these results as CSV</a></p>
  <ul class="catalog-results"></ul>
  <aside class="catalog-tools" hidden aria-label="Tools from the directory maintainer">
    <p><strong>Planning an odds feed?</strong> The directory maintainer runs ParlayAPI. These tools are separate from the directory listings and CSV.</p>
    <ul>
      <li>Before building, <a rel="noreferrer" href="https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/">compare monthly API costs</a> for your leagues and polling schedule.</li>
      <li>Already running a feed? <a rel="noreferrer" href="https://jacobiusmakes.github.io/parlayapi-collections/odds-request-audit/">Check for duplicate requests</a> locally with a redacted log before slowing down updates.</li>
    </ul>
  </aside>
  <noscript><p>Use the <a href="../">full directory</a> to browse every listing by category.</p></noscript>
</div>
<script src="../catalog-finder.js" defer></script>

## Verify a directory snapshot

[Download the data package](downloads/sports-data-directory.zip) if you need to reproduce a shortlist later. Keep the ZIP with your project. It pairs the CSV with its column definitions, row count and SHA-256 fingerprint. The [online descriptor](downloads/datapackage.json) follows the current edition.

Extract the ZIP and run the following command from the extracted directory with the [Frictionless CLI](https://framework.frictionlessdata.io/docs/console/validate.html) installed. The validator checks the saved CSV against its descriptor.

```sh
frictionless validate datapackage.json
```

To print the historical datasets from that same snapshot, run this in Python.

```python
import csv

with open("catalog.csv", encoding="utf-8", newline="") as source:
    for row in csv.DictReader(source):
        if row["category"] == "Historical Datasets":
            print(row["name"])
```

## Compare two resources

[Preview the shortlist in Google Sheets](https://docs.google.com/spreadsheets/d/18mHNyHYu3TMdk00l9Zouou5RVmHyERVYNZKZjRmvAQg/edit?usp=sharing), [make a Google Sheets copy](https://docs.google.com/spreadsheets/d/18mHNyHYu3TMdk00l9Zouou5RVmHyERVYNZKZjRmvAQg/copy) or [download the Excel workbook](https://docs.google.com/spreadsheets/d/18mHNyHYu3TMdk00l9Zouou5RVmHyERVYNZKZjRmvAQg/export?format=xlsx). The workbook contains the 114 listings from December 3, 2026. The downloads above follow later directory edits.

Looking for historical football results? The sheet opens with Football-Data.co.uk and OpenFootball side by side. Follow their publisher links to check a season you need. In your own copy, record the season you found, the reuse terms you checked and your next question in columns F–H of **Catalog**. Choose a different resource in row 5 of **Compare**. Each note stays with its resource when you switch back.

## Find historical datasets

### Filter the current CSV in Google Sheets

Paste this formula into A1 of a blank Google Sheet. Leave columns A and B clear below it. It imports the public directory, keeps rows in **Historical Datasets**, and lists each resource beside its publisher URL in alphabetical order.

```text
=QUERY(IMPORTDATA("https://jacobiusmakes.github.io/awesome-sports-betting-data/downloads/catalog.csv"),"select Col3, Col4 where Col1 = 'Historical Datasets' order by Col3 label Col3 'Resource', Col4 'Publisher URL'",1)
```

Look for **Football-Data.co.uk** and **OpenFootball** in the results. To browse a different category, replace `Historical Datasets` in the formula with `Prediction Market APIs`. The results follow the published catalogue when Sheets refreshes the import.

On the first import, Sheets may show `#REF!`. An editor can choose **Allow access** in a desktop browser to enable external imports for that spreadsheet. To use a local copy, download the CSV above and filter its **category** column. [Google Sheets import help](https://support.google.com/docs/answer/12188454).

### Query the SQLite download

Save the SQLite file as `catalog.sqlite` and run:

```sh
sqlite3 -header -column catalog.sqlite "SELECT name, url FROM resources WHERE category = 'Historical Datasets' ORDER BY name COLLATE NOCASE;"
```

In a spreadsheet, open the CSV and filter the **category** column to **Historical Datasets**. Each row also includes the resource’s **name**, **url** and editorial **description**. The **subcategory** field distinguishes books, courses and blogs where the directory uses a subheading. An empty subcategory means the entry sits directly under its main heading. The CSV prefixes formula-like text with an apostrophe for spreadsheet display. JSON and SQLite retain the original text.

## Source and reuse

The downloads are rebuilt from the [canonical README](https://github.com/JacobiusMakes/awesome-sports-betting-data/blob/main/readme.md) when the directory is published. The directory’s [CC0 dedication](https://github.com/JacobiusMakes/awesome-sports-betting-data/blob/main/license) covers these resource listings and descriptions. Follow each publisher’s terms for the linked data, software or service.

The maintainer is the founder of ParlayAPI, which is listed alongside competing providers. [Read the disclosure](index.md#disclosure) or [contribute a correction](contributing.md).
