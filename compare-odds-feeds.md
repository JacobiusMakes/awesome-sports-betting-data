# Compare two odds feeds with one fixture

Suppose a client wants to display first-half basketball totals from one bookmaker. A provider can list the right league, book and market on its website while the particular quote the client needs is missing or too old to display. Use a small trial to decide whether to expand the evaluation.

[Estimate monthly API credits](#what-does-a-month-of-usable-checks-cost) before your first request, or [calculate the cost per 1,000 usable results](https://jacobiusmakes.github.io/awesome-sports-betting-data/compare-odds-feeds/#feed-trial-cost) with your trial data.

[Send a market test to two vendors](vendor-prop-trial.md) for NBA player points, an NHL alternate puck line or a two-leg same-game parlay. Both suppliers answer the same four questions.

## Write down what the client will accept

In this fictional example, the client wants a pre-match row for Harbor at Valley in the Example Basketball League. The row must show North Book's **first-half total, over 82.5**, a decimal price and the time the source updated the quote. At collection, the quote must be at most 30 seconds old. The client accepts a CSV row for the prototype. Permission to display prices to customers is a separate requirement for launch.

For your own trial, agree on the period, outcome, line, odds format, maximum age and output before collecting a sample. Match the event by teams, competition and scheduled start. Store each provider's event ID separately.

For a separate moneyline example, [compare two saved NBA responses](https://parlay-api.com/migrate-from-the-odds-api?utm_source=github&utm_medium=directory&utm_campaign=directory_fixture_match&utm_content=compare_odds_feeds#local-migration-check) with the directory maintainer’s ParlayAPI checker. In this fictional game the Owls are −120 in one snapshot and −125 in the other. Both pass because the teams, book and outcomes match and both markets have timestamps. Joining on the event ID alone would miss the game.

## Compare what actually came back

Both fictional feeds returned a price for the same event and bookmaker at **18:00:00 UTC**, before tipoff. Their timestamps are on the same date and use UTC.

| Check | Feed A | Feed B |
| --- | --- | --- |
| Outcome returned | First half, over 82.5 at 1.91 | Full game, over 162.5 at 1.91 |
| Quote last updated at source | 17:59:40 | 17:59:50 |
| Age when collected | 20 seconds, within cutoff | 10 seconds, within cutoff |
| Usable row for the client | Yes, for this observation | No, the period and line differ |
| Customer display rights | Unverified | Unverified |

Equal prices alone would hide the mismatch. Keep A's row as a sample. For B, check the documented period filter and repeat the same observation while the market is open. A response with only a collection timestamp leaves source age **unknown**. A correctly matched quote last updated at 17:59:29 would be 31 seconds old and would fail this trial's cutoff.

### Can three prices still leave a market incomplete?

Everton **+410**, draw **+330**, Manchester City **−165**. A feed importer that skips the draw gives Everton a 23.95% share of the two team prices. Include the draw and that falls to **18.65%**. The underlying Everton quote never changed.

These are FanDuel prices from a ParlayAPI sample on December 28, 2026 at 03:13 UTC. The calculation divides each implied probability by the sum for the market. It estimates a share after removing the margin proportionally. It cannot tell you the actual chance of a win.

Now imagine your importer has three rows, but the draw came from a second book. Try this Python check with the saved prices and fictional source labels. All rows here refer to the same fixture, snapshot and regulation-time market. Keep those fields separate in your own data.

```python
from collections import defaultdict

def everton_share(rows):
    books = defaultdict(list)
    for book, side, price in rows:
        books[book].append((side, price))
    for book, pairs in books.items():
        if len(pairs) != 3 or set(dict(pairs)) != {"EVE", "Draw", "MCI"}:
            print(book, "skip")
            continue
        p = {side: 100/(100+x) if x > 0 else -x/(100-x)
             for side, x in pairs}
        print(book, f"{p['EVE']/sum(p.values()):.2%}")

teams = [("A", "EVE", 410), ("A", "MCI", -165)]
everton_share(teams + [("B", "Draw", 330)])
everton_share(teams + [("A", "Draw", 330)])
```

The first call skips both books. The second prints `A 18.65%`. Try substituting a second Everton row for the draw. A row count alone would let it through. This example assumes valid American prices.

For a two-way hockey moneyline that includes overtime and a shootout if needed, requiring a draw would reject a complete pair. Try the directory maintainer’s ParlayAPI worksheets. Each has a price you can edit and a Python example you can run without a key.

- [España · Cambia la cuota del empate y comprueba el efecto en el Everton](https://jacobiusmakes.github.io/parlayapi-notebooks/downloads/odds-practice/cuotas-futbol-1x2.html)
- [Brasil · Mude a odd do empate e confira a probabilidade do Everton](https://jacobiusmakes.github.io/parlayapi-notebooks/downloads/odds-practice/odds-futebol-1x2.html)
- [Canada · Change Colorado’s price and check Anaheim’s share](https://jacobiusmakes.github.io/parlayapi-notebooks/downloads/odds-practice/nhl-odds-canada.html)
- [Québec · Modifiez la cote de l’Avalanche et vérifiez celle des Ducks](https://jacobiusmakes.github.io/parlayapi-notebooks/downloads/odds-practice/cotes-lnh.html)

**Budget for the checks you actually run.** With ParlayAPI, one standard odds call for one league, one market and one region costs one credit. Checking every five minutes for four hours a day over 30 days uses 1,440 credits. At ten minutes it uses 720. Each estimate assumes no retries or additional requests. [Check current prices and limits](https://parlay-api.com/pricing). The five-minute schedule fits [Starter monthly](https://parlay-api.com/signup?tier=starter&billing_interval=month&utm_source=github&utm_medium=directory&utm_campaign=directory_1x2_test&utm_content=starter), while the ten-minute schedule fits [Free](https://parlay-api.com/signup?utm_source=github&utm_medium=directory&utm_campaign=directory_1x2_test&utm_content=free).

### One point, two outcomes

Say both feeds show **1.91** for Austin at the same bookmaker. Your importer stores the game, book, market, team and price. What goes wrong if it drops the spread?

| Fictional final, Austin first | Austin -4.5 | Austin -5.5 |
| --- | --- | --- |
| 104 to 100 | Misses | Misses |
| 105 to 100 | Covers | Misses |
| 106 to 100 | Covers | Covers |

A four-point or six-point win hides the error. A five-point win exposes it. Keep a five-point result in your import tests. At 105 to 100, your code should return two distinct selections. Keep the signed line with the team even if a supplier reverses the order of its outcomes.

[Run the five-point check](https://jacobiusmakes.github.io/parlayapi-collections/same-line/) with the directory maintainer’s ParlayAPI tool. Start with its fictional responses or compare two local NBA JSON files from The Odds API and ParlayAPI. It checks full-game markets only. The first-half example above still needs a separate period check.

### Did the older price take longer to fetch?

Suppose you also timed each complete HTTP call on the client. Feed A took 400 milliseconds and Feed B took 900 milliseconds. A returned the older quote even though its request finished faster. Compare source age with the buyer’s age limit, and compare request duration with the time your application can wait. If the only timestamp is receipt, leave source age unknown.

The directory maintainer’s [worked clock example](https://jacobiusmakes.github.io/parlayapi-notebooks/quote-freshness/#can-i-tell-whether-the-api-took-84-seconds) walks through a source update, response and receipt. Its downloadable spreadsheet works offline with fictional quotes.

### What did the endpoint return in those milliseconds?

In the November 30, 2026 public benchmark, the SharpAPI and TheRundown targets both had a median response time of 26 ms after rounding. TheRundown's endpoint returned HTTP 200 on all 20 attempts. The unauthenticated SharpAPI requests returned 401 or 429 on all 20. The saved run does not give the count for each of those two statuses.

[Download the benchmark history as CSV](https://raw.githubusercontent.com/JacobiusMakes/odds-api-benchmarks/main/results/http-timing-history.csv). Filter `run_date` to `2026-11-30` and compare `target_url`, `http_replies`, `http_2xx` and `p50_seconds`. To assess a priced feed, use equivalent account access and inspect a matching market from each provider. ParlayAPI's founder maintains the benchmark. [Read the measurement method and source records](https://github.com/JacobiusMakes/odds-api-benchmarks/blob/480b701907a6cb0de69b49ffff588c7c2a195705/METHODOLOGY.md#work-with-the-run-history).

[Query the November 30 observations in your browser](sports-api-timing-history.md) to see all seven endpoints together, then change the date or look up an individual provider.

## Time two odds streams

One feed connects in 120 milliseconds. The other takes 350. Which one can put a price on your screen first?

Start both requests on the same machine at the same time. For this fictional trial, each feed has 10 seconds to return North Book’s full-game home moneyline for Valley against Harbor. Match the same fixture, book and selection on both feeds. Start each stopwatch when you send the request and leave it running.

| Time from request | Feed A | Feed B |
| --- | --- | --- |
| Connection opens | 0.12 s | 0.35 s |
| First matching price in the opening snapshot | 1.40 s at +115 | 0.55 s at +115 |
| First subsequent update with a matching price | 6.30 s at +115 | None observed in 10 s |

**B showed the starting price 0.85 seconds sooner.** A’s update repeated +115. Neither sample shows a change in price. A heartbeat tells you the connection is alive. A withdrawal tells you to remove a quote. Neither gives you a price to display.

If your screen needs a price within one second, B passed this attempt and A missed. Repeat across several games and record passes out of **all** attempts, including failed connections. Record how many windows had no update separately. A quiet market can explain a quiet window. To measure delivery delay, independently timestamp a change at the sportsbook and match that change on a synchronized clock.

[Try the free NBA stream replay](https://jacobiusmakes.github.io/parlayapi-collections/odds-stream-timing/) from ParlayAPI, which the directory maintainer runs. Its fictional example separates these clocks without a key. Its optional Python test uses a ParlayAPI odds streaming subscription and accepts any qualifying NBA home price. Apply the same selection filter to both feeds for the matched trial above.

## Can you compare two bookmakers?

Pick the game and two books before you look at the response. One bookmaker can supply both team prices. That gives you a complete moneyline at one book, but leaves nothing to compare across books.

[Try the directory maintainer’s ParlayAPI example](https://jacobiusmakes.github.io/parlayapi-collections/two-books/?via=directory). The opening board is fictional. Choose **Check the NBA sample** for up to five games without an account. If a pregame matchup has comparable prices, choose **Check these books again** later in the same tab. Each click requests one sample.

Compare the same team at the same book between checks. If the game drops out, record the second price as unknown. Equal prices at both checks can hide changes in between. Repeat the trial on the other feed with the same teams, start time and market.

| What came back for the selected game | What to record |
| --- | --- |
| Both team prices and a market time at both books | Record both clocks and your receipt time. Apply your age cutoff before comparing prices. |
| One book missing or one team missing | Keep the game and mark the comparison incomplete. |
| A missing or ambiguous market clock | Record the time as unknown. |
| Game outside the sample, or a failed request | Leave coverage undecided. Check the exact fixture separately. |

The example uses American prices. Convert them to the same format as the other supplier’s before comparing. A difference between two snapshots can reflect when you collected them.

First count the checks your import should return. Three fixtures and two required bookmakers give six fixture/book combinations, including any that are missing. The maintainer’s [runnable PostgreSQL example](https://jacobiusmakes.github.io/parlayapi-collections/postgres-books/) preserves all six and flags absent or unidentified books. It uses the ParlayAPI response shape. When testing another supplier, map its event and bookmaker identifiers first, then inspect the prices for the required market.

Try the directory maintainer’s [offline basketball example](https://github.com/JacobiusMakes/parlayapi-line-shopper/releases/tag/v1.0.0). Run it as published, then add `--books north`. With both fictional bookmakers, South has the higher Comets price and North has the higher Owls price. With only North, the command reports no comparable odds. Both Comets and Owls still appear in the underlying fixture. Record the number of matched bookmakers separately from the number of outcomes.

For a three-way market, ask which bookmaker supplies the best home, draw and away prices. In the maintainer’s [interactive soccer board](https://jacobiusmakes.github.io/parlayapi-notebooks/serie-a-draws/#book-selection), all three fictional books together imply 93.75%. Leave only North checked and the total reaches 105.43%, even though North still prices all three outcomes. Record which books your client can use alongside the outcomes you matched.

### Which team is favored when both prices are negative?

In a two-team moneyline, compare what each side would return for the same stake at the **same book**. The shorter price pays less on a win. A minus sign alone cannot tell you which team has the shorter price.

Here are three test cases for an odds importer. Prices are in American format, away team first. DK is DraftKings and FD is FanDuel. These are saved examples from the directory maintainer’s ParlayAPI previews on December 14, 2026.

| Away at home | DK | FD | Result |
| --- | --- | --- | --- |
| Florida at Boston | +102 / −122 | −102 / −118 | Boston favored at both |
| Pittsburgh at Jacksonville | +211 / −256 | +225 / −275 | Jacksonville favored at both |
| Chicago at Buffalo | +120 / −142 | +120 / −142 | Buffalo favored at both, identical quotes |

The [NHL example](https://jacobiusmakes.github.io/parlayapi-collections/nhl-odds-api/) is a useful test. At FanDuel, a $100 stake on Boston at −118 would win $84.75 before returning the stake. Florida at −102 would win $98.04. A parser that tags every negative price as a favorite would pick both teams. Confirm the overtime and shootout rules separately.

In the [NFL example](https://jacobiusmakes.github.io/parlayapi-collections/nfl-odds-api/), the two Pittsburgh prices differ by $14 in winnings per $100, yet the books agree on the favorite. Keep **price difference**, **different favorite** and **missing comparison** as separate results. If the two sides pay the same at one book, report no favorite there.

Both examples include market timestamps and a public request. The saved prices let you test the same inputs again. A new request can return different games. These observations cannot establish a price change over time or a provider’s overall coverage.

### Can +170 and +180 give the same percentage?

Harbor visits Valley. These fictional books quote the same two-way, full-game moneyline at the same time under identical rules. After removing each book’s margin proportionally, which book gives Harbor the highest percentage?

| Book | Harbor (away) | Valley (home) |
| --- | --- | --- |
| A | +170 | −224 |
| B | +180 | −200 |
| C | +150 | −165 |

For Book A, divide Harbor’s implied probability by the sum for both teams. That gives `(100/270) ÷ (100/270 + 224/324)`, or **34.88%**. Try B and C, keeping the full precision until the last step.

Book B pays $10 more than A on a winning $100 stake on Harbor, yet both give Harbor **34.88%** after adjustment. Book C gives Harbor **39.11%**, or **4.23 percentage points** above the median of A and B.

[Check the three calculations](https://jacobiusmakes.github.io/parlayapi-collections/consensus-odds/#demo) in the directory maintainer’s ParlayAPI example. The gap measures disagreement under this method. It cannot tell you Harbor’s true chance of winning.

## Put a bound on the next trial

A 15-minute window sampled once a minute, starting at minute 0 and ending before minute 15, gives 15 polls. If one poll takes two pages, budget 30 HTTP requests per feed, or 60 across two feeds. Retries and event discovery add requests. Use each provider's documented billing unit to calculate credits or cost. A per-game price needs a game count, even when you already know the request count.

### What does a month of usable checks cost?

How can the same 10,800 calls use twice as many credits? Take a scoreboard that requests NBA odds for one US region once a minute, six hours a night for 30 nights. At one credit per returned market per region, a 20,000-credit plan covers the first version below.

| NBA request | HTTP calls | Monthly credits | Room on a 20,000-credit plan |
| --- | ---: | ---: | --- |
| [Moneyline](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/1/6/30/1/h2h) | 10,800 | 10,800 | 9,200 left |
| [Moneyline and spreads](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/1/6/30/1/h2h-spreads) | 10,800 | 21,600 | 1,600 short |

Open a row to compare The Odds API and ParlayAPI at that schedule. The directory maintainer runs ParlayAPI. Each estimate assumes all selected markets come back and every scheduled response is billable. Check actual usage against your logs. Retries and extra pages can add calls.

#### What changes when you add two leagues?

Suppose you cover the NBA, NFL and NHL for eight hours a day on 30 days. Each league needs one request per refresh, with moneylines, spreads and totals in one region. Assume each response is billable for all three markets.

| Refresh interval | Calls per month | Credits at three per call |
| --- | ---: | ---: |
| [One minute](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/1/8/30/3/h2h-spreads-totals) | 43,200 | 129,600 |
| [Five minutes](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/5/8/30/3/h2h-spreads-totals) | 8,640 | 25,920 |

Slowing the checks saves 103,680 credits in this example. Would you have seen the move? A five-minute schedule can miss a price that appears at 7:01 and disappears at 7:04 between two checks at 7:00 and 7:05. Checking every minute still depends on when the supplier publishes the price.

#### Did two workers fetch the same odds?

An NBA scoreboard and an alert service each check the same three markets at 7 p.m. A third call lands one millisecond later. Which calls would you investigate before you cut the refresh rate?

Try this in SQLite. Each row represents one successful, billed request. The example uses a permission group, a label for the complete request and the credits actually charged. The labels are local aliases.

```sql
WITH calls(at_utc, scope, request, credits) AS (
  VALUES
    ('2026-01-03T19:00:00.000Z', 'desk_a', 'nba_board', 3),
    ('2026-01-03T19:00:00.000Z', 'desk_a', 'nba_board', 3),
    ('2026-01-03T19:00:00.001Z', 'desk_a', 'nba_board', 3)
)
SELECT at_utc, scope, request, COUNT(*) AS copies,
       (COUNT(*) - 1) * credits AS credits_to_review
FROM calls
GROUP BY at_utc, scope, request, credits
HAVING COUNT(*) > 1
```

The first two calls match. Three of the nine credits are worth reviewing. The later observation might catch a new price. Keep timestamps at full precision in a consistent UTC format, and rule out duplicate log entries. Even simultaneous responses can differ.

Use separate labels for different permissions, credentials or customers. Change the request label when any parameter changes. Only share responses when permitted and when one observation serves both readers. The maintainer's [local odds request audit](https://jacobiusmakes.github.io/parlayapi-collections/odds-request-audit/) runs the check in Python on a redacted CSV. Its monthly plan comparison uses ParlayAPI credits.

#### How much does each passing check cost?

Now compare the price of a useful result. Suppose the trial checks the same 100 scheduled observations on both feeds. Count one pass when all required books, markets and timestamps meet the brief in that observation. Keep missed games and failed calls in the denominator.

Count a scheduled check once, even when it takes several requests. Include any extra charges in the fee. The estimate assumes the same pass rate next month.

<div id="nba-props-sql" style="scroll-margin-top:5rem"></div>
<div id="nba-props-schedule" style="scroll-margin-top:5rem"></div>
<div id="feed-trial-cost" style="scroll-margin-top:5rem"></div>
<script src="../feed-budget.js?v=props1" defer></script>
<noscript><p><a href="#how-many-pages-does-an-nba-player-prop-check-take">See the NBA player points budget below.</a></p></noscript>

| Fictional feed | Monthly fee | Trial passes | Projected passes in 10,800 checks | Monthly fee per 1,000 projected passes |
| --- | ---: | ---: | ---: | ---: |
| A | $20 | 50 of 100 | 5,400 | $3.70 |
| B | $30 | 90 of 100 | 9,720 | $3.09 |

Divide the fee by projected passes and multiply by 1,000. Here the higher fee buys more usable observations per dollar. The projection assumes each plan covers the full workload and the trial represents the rest of the month. With zero passes, leave the unit cost undefined. Repeat the check across the leagues and hours you intend to serve before committing.

In this example, A needs 60 passes out of 100 to tie B at the current fees. Try changing A from 50 to 60, then to 61.

#### How many pages does an NBA player prop check take?

Suppose you refresh NBA player points every 30 seconds for two hours on six game nights. That makes **1,440 scheduled checks**. On the directory maintainer’s ParlayAPI, each successful league props page costs three credits, even an empty one. Count the pages your filters actually require.

With four pages every time, that’s 1,440 × 4 × 3 = **17,280 credits**. Starter includes 20,000 per month. You could fetch a fifth page on 906 of those checks and finish at 19,998 credits. One more page puts you at 20,001. That’s a reason to measure how often page five shows up before you choose a plan.

[Check NBA player points coverage](https://parlay-api.com/player-props-api) with your own key, then inspect the charge on a sample page. For a local test without a key, [match six fictional player quotes in SQLite](vendor-prop-trial.md#check-a-second-observation). These budgets assume no other usage. Check [current plan limits](https://parlay-api.com/pricing) for your account.

### What if the project is a backtest?

First check the oldest date you need. Polling current odds cannot recover a price from last season. [Check a league, book and start date](https://jacobiusmakes.github.io/parlayapi-collections/archive-check/) with ParlayAPI, which the directory maintainer runs. The tool estimates the requests and credits for one US moneyline lookup per day. An archive date range can contain gaps. Confirm the actual game, market and timestamp with a priced sample before committing to a plan.

## Copy this into the client brief

[Open the plain-text trial worksheet](feed-trial-worksheet.txt). Save a copy for each observation and record both feeds against the same requirement. A missing source time leaves freshness unknown.

If you are still choosing providers, use the [sports-data shortlist](download-directory.md#compare-two-resources) to keep a dated sample and a rights question beside each provider’s listing.

| Field | Fill in before making the decision |
| --- | --- |
| Required row | League, scheduled start in UTC, teams, bookmaker, market, period, outcome and line |
| Acceptance rule | Price format, source timestamp definition, maximum age and required output |
| Observation | Provider event ID, collection time, source time, matched fields and a redacted sample |
| Intended use | Internal prototype or customer display, with the applicable terms or permission |
| Decision | Pass, fail or unknown for each requirement, plus the next sample or document needed |

Keep the fixture and collection time alongside the result. One passing row supports a decision to test the next fixture. Broader coverage and freshness claims need observations across the events and times your client plans to serve.

[Download the first-half and full-game comparison graphic (PNG)](https://jacobiusmakes.github.io/awesome-sports-betting-data/cards/compare-odds-feeds.png)

The directory maintainer runs ParlayAPI. Its [evaluation lab](https://parlay-api.com/tools/evaluation-lab) and [two-page purchasing brief (PDF)](https://jacobiusmakes.github.io/parlayapi-notebooks/downloads/sports-data-purchase-review.pdf) are optional examples from one supplier. The worksheet works with any pair of providers.
