# Can historical results tell you what a parlay would have paid?

Both teams won. The straight prices on your screen were 1.80 and 1.90. Would a $10 ticket have returned $34.20?

In this fictional example the book accepted the two legs at **3.20**, so the winning ticket returned **$32.00 including stake**. Multiplying the singles gives 3.42. That number describes a pricing assumption. Only the ticket record establishes which combined price the book accepted.

[Run the nine cases in the SQLite playground](https://sqlime.org/#gist:b55324b9e8a24acd3a0940d57874fa42). Select **Run** to see all nine. The examples cover two different soccer games, regulation results and ordinary cash stakes. Voids, promotions, cash-outs and same-game pricing require their own records and rules.

## Choose the data for your question

| Question | What to look for | Where to start |
| --- | --- | --- |
| Did my selections win? | Match identity, the selected side, final score and the settlement period. A knockout winner can differ from the winner at 90 minutes. | [OpenFootball World Cup results](https://github.com/openfootball/worldcup.json) separate regulation, extra-time and shoot-out scores when supplied. |
| What was the closing price? | Book, market, outcome, closing fields and a unique fixture. A season CSV can have blanks. | [Football-Data.co.uk](https://www.football-data.co.uk/data.php) publishes football results and odds for private individual use. Review its terms for your use. [Try the matching exercise with fictional rows](https://github.com/JacobiusMakes/parlayapi-notebooks/tree/main/labs/historical-match). |
| Which price could a model have seen at decision time? | A snapshot taken by that time, plus your receipt time if you are replaying what your system actually knew. | [The Odds API historical endpoint](https://the-odds-api.com/liveapi/guides/v4/#historical-odds) returns the closest snapshot at or before the requested timestamp. Check the returned timestamp and available book and market. |
| Is it worth evaluating a specific archive? | The sport/source intersection and date range, followed by a priced sample for the market and date you need. | [ParlayAPI historical coverage lookup](https://parlay-api.com/historical-coverage?utm_source=github_pages&utm_medium=directory&utm_campaign=historical_parlay_replay) reports row counts and date bounds. A span can contain gaps. ParlayAPI maintains this directory. |
| What was the return on an accepted ticket? | The accepted combined price, cash stake, exact legs and applicable settlement rules, or a settlement receipt. | Use your own ticket export privately. The playground uses entirely invented records. |

## Read the replay

| Case | What the records establish |
| --- | --- |
| Accepted winning ticket | Two winning legs. The $10 stake at 3.20 returns $32 gross, or $22 profit. |
| Straight prices only | Both selections won and both singles were visible. The combined price and actual return are unknown. |
| Second quote arrived late | The source stamped the second price at 17:59:50 UTC. It reached the desk at 17:59:53.500. At 17:59:53 only one single was available. |
| Accepted losing ticket | One selection lost. Under the stated cash-ticket rules the gross return is $0. |
| Missing regulation result | The ticket has an accepted price. One result is missing, and the known leg won, so the return is still unknown. |
| Results only | Both final results are available in hindsight. Neither straight price from that book was visible by the earlier decision time. |
| Price withdrawn | At 18:00:07 the 1.90 price is gone. A query that searches only rows with a price will bring it back by mistake. |
| Conflicting prices | The book stamped 1.92 and 1.96 at 18:00:10. Both have arrived by 18:00:12, with no sequence number to settle the tie. |
| Newer price received | At 18:00:18 a newer 2.00 quote pairs with 1.95. Their product is 3.90. The book has yet to accept a ticket. |

## Would your model have seen 1.90?

At 18:00:03 your database still shows 1.90. The book has already withdrawn the quote, but your system only receives that message at 18:00:04. A replay at 18:00:03 can tell you what was on your screen. It cannot prove the book would have taken your bet.

Read the last three rows of the `leg_2` column. The away price goes from `withdrawn` to `conflict` to `quoted`. To see the price alongside each decision time, replace the report query with this one and press **Run**.

```sql
SELECT decision_utc, quote_state, observed_single
FROM leg_evidence
WHERE case_id IN (7, 8, 9) AND leg = 2
ORDER BY decision_utc;
```

For a feed trial, ask for one example of a market being pulled and reopened. Keep the source time and the time your system received each message. Here an explicit withdrawal has a blank price. A missing row in an unrelated response cannot tell you that a book withdrew its offer.

In the playground, run this query to see which leg is missing its quote. A blank SQL value means the observation is unknown.

```sql
SELECT game, side, decision_utc, observed_single, final_side
FROM leg_evidence
WHERE case_id = 3
ORDER BY leg;
```

To run the exercise offline, download [the tables and views](replay/schema.sql) and [the report query](replay/query.sql) into the same folder. Start `sqlite3 :memory:` there and enter:

```text
.read schema.sql
.read query.sql
```

## Half a second can put a future price in your backtest

The model makes its decision at 17:59:53. The book stamped a 1.90 quote
three seconds earlier, but the app received it at 17:59:53.500. Should the
model get to use it?

Try this in the playground after running the nine cases. The last two
columns show what a text comparison lets through and what the replay
actually counts.

```sql
SELECT e.decision_utc, q.seen_utc, q.decimal_price,
       q.seen_utc <= e.decision_utc AS raw_text_says_visible,
       e.observed_single AS price_visible_at_decision
FROM leg_evidence AS e
JOIN cases AS c ON c.id = e.case_id
JOIN quotes AS q ON q.book = c.book AND q.game = e.game AND q.side = e.side
WHERE e.case_id = 3 AND e.leg = 2 AND q.decimal_price = 1.90;
```

You should get **1** in the fourth column and a **blank** in the fifth.
SQLite sorts the dot in `.500Z` before the `Z` in the whole-second timestamp.
That puts a late price on screen early. The replay compares the whole second
and fractional digits together, treating `.5Z` and `.500Z` as the same instant.

For your own data, first convert valid times to zero-padded UTC like
`2026-05-15T17:59:53Z` or `2026-05-15T17:59:53.500Z`. The example assumes
that format. Keep tickets with missing legs in the results so you can count
how many you couldn't grade.

## How many Brazilian games fall outside the archive?

A two-leg football replay loses the whole ticket if either leg has no usable price. Start by ruling out impossible dates. On December 28, 2026, the earliest Série A game date with a bet365 moneyline in the ParlayAPI archive was August 16, 2025. That alone puts **118 of 300 fixtures (39.3%)** from May through November 2025 out of reach for that source.

Run this in Python without a key. It reads [OpenFootball’s fixture dates](https://github.com/openfootball/football.json/blob/3b8066e9c5825a84536185b8f11482cee3c7cb97/2025/br.1.json) and the [six saved archive checks](https://jacobiusmakes.github.io/parlayapi-sheets/football-2026-12-28.json). ParlayAPI maintains this directory and supplied the archive sample.

```python
import json
from urllib.request import urlopen

def read(url):
    with urlopen(url, timeout=15) as response:
        return json.load(response)

games = read("https://raw.githubusercontent.com/openfootball/football.json/"
             "3b8066e9c5825a84536185b8f11482cee3c7cb97/2025/br.1.json")["matches"]
checks = read("https://jacobiusmakes.github.io/parlayapi-sheets/"
              "football-2026-12-28.json")["data"]
dates = [game["date"] for game in games
         if "2025-05-01" <= game["date"] <= "2025-11-30"]
for row in checks:
    if row["sport_key"] != "soccer_brazil_campeonato":
        continue
    first = row["first_moneyline_game_date"]
    last = row["last_moneyline_game_date"]
    outside = sum(day < first or day > last for day in dates)
    print(row["source"], outside, "outside,", len(dates) - outside, "to check")
```

You should see 182 games left to check for bet365 and zero for Superbet, whose range begins in August 2026. This screen compares the recorded calendar dates. Reconcile kickoff times and time zones near each boundary. For the remaining fixtures, match the teams and look for home, draw and away prices at the same book before the decision time. Count a missing leg separately from a losing pick.

[Repeat the source checks in Portuguese for Série A](https://jacobiusmakes.github.io/parlayapi-sheets/pt-br/odds-historicas-brasileirao/) or [in Spanish for Liga MX and LaLiga](https://jacobiusmakes.github.io/parlayapi-sheets/es/cuotas-historicas-liga-mx/). For your own dates, [check ParlayAPI’s archive and plan windows](https://parlay-api.com/historical-coverage?utm_source=github&utm_medium=directory&utm_campaign=directory_archive_dates&utm_content=fixture_window) before requesting a paid sample. A longer plan window cannot fill a missing fixture.

## What would it cost to collect my own snapshots?

A closing line can't tell you when your app saw a price. If you need that
history, save each response with its receipt time. Before paying for a faster
schedule, check how often your model actually makes a decision.

For example, take one US NBA moneyline board per check during a three-hour
window on 20 nights. [Download the maintainer’s Python example](https://raw.githubusercontent.com/JacobiusMakes/parlay-api-python/main/examples/odds_dashboard.py)
and run these two estimates locally. Neither command needs a key or calls the API.

```sh
python3 odds_dashboard.py --minutes 5 --estimate 3 20
python3 odds_dashboard.py --minutes 1 --estimate 3 20
```

* Every five minutes gives 36 checks a night, or **720 credits** a month. [ParlayAPI Free includes 1,000](https://parlay-api.com/signup?utm_source=github_pages&utm_medium=directory&utm_campaign=replay_receipt_time&utm_content=five_minute).
* Every minute gives 180 checks a night, or **3,600 credits** a month. [Starter includes 20,000 for $5 a month](https://parlay-api.com/signup?tier=starter&billing_interval=month&utm_source=github_pages&utm_medium=directory&utm_campaign=replay_receipt_time&utm_content=one_minute).

The dashboard displays current prices. You supply the storage. Both schedules
can miss a price that comes and goes between checks. Neither reconstructs past
tickets or supplies combined parlay prices. These estimates assume one market,
one region and one credit per check. Include other calls and billable retries
when you [compare plans](https://parlay-api.com/pricing) or [check your existing plan](https://parlay-api.com/dashboard/billing).

## How did one round produce 84 winning triples?

Toulouse lost 2–1 to Lyon on Friday, April 14, 2023. Every other home side in Ligue 1 won that round. A backtest that selects every possible group of three home teams shows **84 wins from just nine winning teams**. Change the result of one of those nine games to a draw and 28 of the wins disappear together.

The [BetBase season CSV](https://betbase.site/en/tools/football-outcome-explorer) gives the starting counts. In France the home team won 163 of 380 games that season. To see how often those wins overlapped, use the individual match results in the OpenFootball files linked from the CSV.

| Season | All home wins in the selected round | Winning triples that round | Winning triples all season |
| --- | ---: | ---: | ---: |
| La Liga 2023/24, round 5 | 8 of 10 | 56 of 120 | 372 of 4,560 |
| Ligue 1 2022/23, round 31 | 9 of 10 | 84 of 120 | 432 of 4,560 |

**España.** El Mallorca ganó en Vigo y el Girona en Granada. Los otros ocho locales ganaron. La jornada 5 por sí sola aportó el 15,1 % de todos los tríos locales ganadores de la temporada. Si separas los datos al azar por combinada, el mismo partido puede acabar en entrenamiento y en prueba. [Comprueba las tres cuotas de un mercado 1X2 en español](https://parlay-api.com/tools/cuotas-futbol-1x2?utm_source=github_pages&utm_medium=research&utm_campaign=es_jornada_cinco) con una muestra de la Premier League.

**France.** Sans la 31e journée, il reste 348 triplés gagnants sur 4 440, soit 7,84 % au lieu de 9,47 %. Cette journée a été choisie après coup. Pour tester un modèle, fixez la date de coupure avant de regarder les résultats. [Essayer la lecture des cotes en français](https://parlay-api.com/tools/odds-api-fr?utm_source=github_pages&utm_medium=research&utm_campaign=fr_journee_31).

### Reproduce the counts

Save the [Spanish JSON](https://raw.githubusercontent.com/openfootball/football.json/e6744429ee395bc86f247348c6184bb08d4eb361/2023-24/es.1.json) as `es.json` and the [French JSON](https://raw.githubusercontent.com/openfootball/football.json/e6744429ee395bc86f247348c6184bb08d4eb361/2022-23/fr.1.json) as `fr.json`. Run this in the same folder with Python 3.9 or later.

```python
import json
from itertools import combinations
from pathlib import Path

for league, focus in [("es", 5), ("fr", 31)]:
    games = json.loads(Path(league + ".json").read_text(encoding="utf-8"))["matches"]
    rounds = {n: [] for n in range(1, 39)}
    seen = set()
    for g in games:
        pair = (g["team1"], g["team2"])
        if pair in seen:
            raise ValueError(pair)
        seen.add(pair)
        score = g["score"]
        home, away = score["ft"] if isinstance(score, dict) else score
        n = int(g["round"].split()[-1])
        rounds[n].append(home > away)
    if any(len(r) != 10 for r in rounds.values()):
        raise ValueError("Expected 38 rounds of ten games")
    wins = [sum(all(t) for t in combinations(r, 3)) for r in rounds.values()]
    print(league, wins[focus - 1], sum(wins))
```

Expect `es 56 372` and `fr 84 432`. Each round gives 120 unordered triples. The rounds here are official matchdays, which can span several dates. These are overlapping combinations of final scores. They give no evidence that the three prices were available together or that a sportsbook accepted those combinations.

### Collect prices before the first kickoff

For a forward test, lock the selections before the earliest kickoff in each triple. Save the actual receipt time, event, book, market, side and price, keeping the draw outcome. Skip any triple with a missing quote. Keep entire fixtures on one side of the training cutoff and check that every training result was known by that time.

For five three-hour windows per month, one standard 1X2 board request per minute in one region uses **900 credits per league**. One request covers the available board. Check that the fixtures and sources you need are present. Additional calls, markets and retries cost extra.

- [One league on ParlayAPI Free](https://parlay-api.com/signup?utm_source=github_pages&utm_medium=research&utm_campaign=rounds_capture&utm_content=one_league) uses 900 of 1,000 monthly credits.
- [Both leagues on monthly Starter](https://parlay-api.com/signup?tier=starter&billing_interval=month&utm_source=github_pages&utm_medium=research&utm_campaign=rounds_capture&utm_content=two_leagues) use 1,800 of 20,000.

## If you only need the closing line

An NBA model comparing a final moneyline across books can use a closing archive. For a decision at 18:00:03, a closing row alone cannot settle the question above.

[Try the directory maintainer’s NBA closing-price notebook](https://colab.research.google.com/github/JacobiusMakes/betting-model-starter/blob/main/02-backtest-clv.ipynb). Leave `USE_ARCHIVE = False`, set `ARCHIVE_DATE` to a past UTC game date and run the settings cell. It checks ParlayAPI’s published history windows without making an odds request. Compare yesterday with 14 days ago. Each page with rows costs 10 credits, but the older date needs a longer history window under the listed terms. Check [plan limits](https://parlay-api.com/pricing) and coverage first. A page with no rows costs nothing, and the `x-requests-last` response header shows what a call cost.

For a historical simulation, decide how to handle missing prices before comparing strategies. Report how many candidate tickets had all required observations. Nine teaching cases cannot establish a betting edge.

[Download the illustrated $10 ticket for a lesson or slide (PNG)](https://jacobiusmakes.github.io/awesome-sports-betting-data/cards/historical-parlay-replay.png)
