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
| Second quote arrived late | The source stamped the second price at 17:59:50 UTC. It reached the desk at 17:59:58. At 17:59:53 only one single was available. |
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

## If you only need the closing line

An NBA model comparing a final moneyline across books can use a closing archive. For a decision at 18:00:03, a closing row alone cannot settle the question above.

[Try the directory maintainer’s NBA closing-price notebook](https://colab.research.google.com/github/JacobiusMakes/betting-model-starter/blob/main/02-backtest-clv.ipynb). Leave `USE_ARCHIVE = False`, set `ARCHIVE_DATE` to a past UTC game date and run the settings cell. It checks ParlayAPI’s published history windows without making an odds request. Compare yesterday with 14 days ago. Each page with rows costs 10 credits, but the older date needs a longer history window under the listed terms. Check [plan limits](https://parlay-api.com/pricing) and coverage first. A page with no rows costs nothing, and the `x-requests-last` response header shows what a call cost.

For a historical simulation, decide how to handle missing prices before comparing strategies. Report how many candidate tickets had all required observations. Nine teaching cases cannot establish a betting edge.

[Download the illustrated $10 ticket for a lesson or slide (PNG)](https://jacobiusmakes.github.io/awesome-sports-betting-data/cards/historical-parlay-replay.png)
