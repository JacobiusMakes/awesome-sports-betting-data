---
description: Compare the two latest sports API timing runs by endpoint, HTTP status and runner, or explore the 17-run historical edition.
dataset:
  "@context": https://schema.org
  "@type": Dataset
  name: Public HTTP timing history for seven sports data APIs, August–November 2026
  description: This edition contains 104 provider observations from 17 runs. Each row identifies the endpoint, HTTP outcomes and response times for unauthenticated requests from a single runner per run.
  creator:
    "@type": Person
    name: Jacob Galperin
    url: https://github.com/JacobiusMakes
  temporalCoverage: 2026-08-27/2026-11-30
  license: https://github.com/JacobiusMakes/odds-api-benchmarks/blob/480b701907a6cb0de69b49ffff588c7c2a195705/LICENSE
  isBasedOn: https://github.com/JacobiusMakes/odds-api-benchmarks/blob/480b701907a6cb0de69b49ffff588c7c2a195705/METHODOLOGY.md#work-with-the-run-history
  variableMeasured:
    - HTTP reply count
    - HTTP 2xx response count
    - Median HTTP response time in seconds
  distribution:
    "@type": DataDownload
    encodingFormat: text/csv
    contentUrl: https://github.com/JacobiusMakes/odds-api-benchmarks/releases/download/http-timing-history-2026-11-30/http-timing-history.csv
---

# Sports API response times and HTTP status

Which sports data endpoints answered before you signed up? On November 30, seven endpoints responded to every request. Two returned HTTP 200 throughout. Four required authentication on every attempt, and one returned a mix of authentication and rate-limit responses.

[Explore one date in your browser](https://lite.datasette.io/?csv=https%3A%2F%2Fraw.githubusercontent.com%2FJacobiusMakes%2Fodds-api-benchmarks%2F480b701907a6cb0de69b49ffff588c7c2a195705%2Fresults%2Fhttp-timing-history.csv#/data?sql=select+provider%2C+attempts%2C+http_2xx%2C+statuses_seen%2C%0A+++++++round%281000+%2A+p50_seconds%2C+1%29+as+median_ms%0Afrom+%5Bhttp-timing-history%5D%0Awhere+run_date+%3D+%3Aday%0Aorder+by+provider+collate+nocase&day=2026-11-30) · [Download the fixed CSV edition](https://github.com/JacobiusMakes/odds-api-benchmarks/releases/download/http-timing-history-2026-11-30/http-timing-history.csv)

## Compare the two most recent runs

[Open the two-run comparison in Datasette](https://lite.datasette.io/?csv=https%3A%2F%2Fraw.githubusercontent.com%2FJacobiusMakes%2Fodds-api-benchmarks%2Fmain%2Fresults%2Fhttp-timing-history.csv#/data?sql=select+run_date%2C+provider%2C+target_url%2C+attempts%2C+http_2xx%2C+statuses_seen%2C%0A+++++++round%281000+%2A+p50_seconds%2C+1%29+as+median_ms%2C+runner_platform%0Afrom+%5Bhttp-timing-history%5D%0Awhere+run_date+in+%28%0A++select+distinct+run_date+from+%5Bhttp-timing-history%5D%0A++order+by+run_date+desc+limit+2%0A%29%0Aorder+by+provider+collate+nocase%2C+run_date+desc) or [download the current timing history as CSV](https://raw.githubusercontent.com/JacobiusMakes/odds-api-benchmarks/main/results/http-timing-history.csv). The query picks the two newest dates in the file and shows each endpoint, how many requests returned 2xx, the status codes, median response time and runner platform.

On December 7, 2026, the seven endpoints returned 140 HTTP replies. Only 40 were HTTP 200. Those came from the ParlayAPI and TheRundown sports-list endpoints. The other 100 replies were 86 authentication refusals (401) and 14 rate-limit responses (429). [Inspect the December 7 observations](https://github.com/JacobiusMakes/odds-api-benchmarks/blob/b0b92f23293cb0a2f5a61fd794abcebea11658be/results/2026-12-07/latency.json).

When comparing weeks, check the endpoint and runner before interpreting a timing change. The November 30 and December 7 runs recorded different runner platforms. To measure quote freshness, you also need the timestamp of a priced selection.

## November 30 in one runner

Each row covers 20 unauthenticated requests to one endpoint. Times are the median in milliseconds, rounded to one decimal place. The two endpoints returning 200 served sports information. A buyer evaluating live odds still needs a matching event, bookmaker, market, price and source timestamp.

| Provider | HTTP status seen | 2xx replies out of 20 | Median, ms |
| --- | --- | ---: | ---: |
| OddsPapi | 401 | 0 | 123.0 |
| ParlayAPI | 200 | 20 | 312.4 |
| PinnFeed | 401 | 0 | 324.5 |
| SharpAPI | 401 and 429 | 0 | 25.7 |
| SportsGameOdds | 401 | 0 | 61.1 |
| The Odds API | 401 | 0 | 30.1 |
| TheRundown | 200 | 20 | 25.6 |

In the browser query, change the **day** to `2026-08-27` and run it again. Six providers appear on that date. PinnFeed first appears on November 26.

## How much history is there for one provider?

[Open PinnFeed’s two dated observations](https://lite.datasette.io/?csv=https%3A%2F%2Fraw.githubusercontent.com%2FJacobiusMakes%2Fodds-api-benchmarks%2F480b701907a6cb0de69b49ffff588c7c2a195705%2Fresults%2Fhttp-timing-history.csv#/data?sql=select+run_date%2C+target_url%2C+http_replies%2C+http_2xx%2C%0A+++++++statuses_seen%2C+round%281000+%2A+p50_seconds%2C+1%29+as+median_ms%0Afrom+%5Bhttp-timing-history%5D%0Awhere+provider_id+%3D+%3Aprovider%0Aorder+by+run_date+desc&provider=pinnfeed). Change **provider** to `therundown` and run the query to see its 17 observations. The endpoint appears beside each date so you can check what was timed. A date with no observation leaves that endpoint’s behavior unknown.

This edition covers August 27 through November 30, 2026. It has **104 provider observations from 17 runs**, with 2,080 timed requests in total. A blank count or percentile means the original run lacked enough detail to report it. On November 30, SharpAPI’s saved record contains both 401 and 429, with no count for each status.

Jacob Galperin, ParlayAPI’s founder, maintains the benchmark. The CSV includes a relative path to each run’s original JSON. [Read the measurement method](https://github.com/JacobiusMakes/odds-api-benchmarks/blob/480b701907a6cb0de69b49ffff588c7c2a195705/METHODOLOGY.md#work-with-the-run-history), [inspect the November 30 source](https://github.com/JacobiusMakes/odds-api-benchmarks/blob/480b701907a6cb0de69b49ffff588c7c2a195705/results/2026-11-30/latency.json) or [download the dated release](https://github.com/JacobiusMakes/odds-api-benchmarks/releases/tag/http-timing-history-2026-11-30).

## Cite this dataset

Jacob Galperin. *Public HTTP timing history for seven sports data APIs, August to November 2026*. Released December 4, 2026. The final measurement in this edition was November 30.

[Download the reference for Zotero or EndNote (RIS)](https://github.com/JacobiusMakes/odds-api-benchmarks/releases/download/http-timing-history-2026-11-30/sports-api-http-timing-2026-11-30.ris) or [open the dated CSV release](https://github.com/JacobiusMakes/odds-api-benchmarks/releases/tag/http-timing-history-2026-11-30). If you quote a response time, include the run date, endpoint and HTTP status so readers can interpret the number.

## Try the same fixture in two feeds

To compare odds, pick a game and record the same bookmaker, period and selection in each feed. For a first observation, the maintainer’s [public ParlayAPI preview](https://parlay-api.com/try?utm_source=github_pages&utm_medium=research_guide&utm_campaign=http_timing_history&utm_content=dataset_preview) displays a small sample for the sport you select. Choose a fixture from that sample and check the equivalent request with the other provider. Record the HTTP response separately from whether the exact price you needed was present. [Use the two-feed trial worksheet](compare-odds-feeds.md#copy-this-into-the-client-brief).
