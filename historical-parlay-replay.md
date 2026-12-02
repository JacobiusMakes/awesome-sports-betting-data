# Can historical results tell you what a parlay would have paid?

Both teams won. The straight prices on your screen were 1.80 and 1.90. Would a $10 ticket have returned $34.20?

In this fictional example the book accepted the two legs at **3.20**, so the winning ticket returned **$32.00 including stake**. Multiplying the singles gives 3.42. That number describes a pricing assumption. Only the ticket record establishes which combined price the book accepted.

[Run the six cases in the SQLite playground](https://sqlime.org/#gist:b55324b9e8a24acd3a0940d57874fa42). Select **Run** to see all six. The examples cover two different soccer games, regulation results and ordinary cash stakes. Voids, promotions, cash-outs and same-game pricing require their own records and rules.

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
| Second quote arrived late | The source stamped the second price at 17:59:50 UTC. It reached the desk at 17:59:58. At 17:59:53 only one single was available. |
| Accepted losing ticket | One selection lost. Under the stated cash-ticket rules the gross return is $0. |
| Missing regulation result | The ticket has an accepted price. One result is missing, and the known leg won, so the return is still unknown. |
| Results only | Both final results are available in hindsight. Neither straight price from that book was visible by the earlier decision time. |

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

The six cases contain individual price observations. A production replay also needs to account for withdrawals and conflicting updates before treating an earlier quote as still available.

For a historical simulation, decide how to handle missing prices before comparing strategies. Report how many candidate tickets had all required observations. Six teaching cases cannot establish a betting edge.

[Download the illustrated $10 ticket for a lesson or slide (PNG)](https://jacobiusmakes.github.io/awesome-sports-betting-data/cards/historical-parlay-replay.png)
