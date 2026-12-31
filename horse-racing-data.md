# Horse racing data: which price belonged to this runner?

Lantern Bay finishes third at North Quay. One screen showed **5.00 to win**, another showed **2.00 for a top-three finish**, and a third showed **2.30 for a top-two finish**. Only the top-three selection paid in this fictional race. A results file can confirm third place. To establish which price a reader saw before the start, you also need a timestamped offer and its payout terms.

## Replay the price check

At 14:04:00 UTC a reader wanted the **top-three** price for runner **R07** in **race 4**. The seven fictional observations below are decimal back offers. Each comes from a different source. The runner number repeats in race 5.

| Source | What it offered | What the record shows at 14:04:00 |
| --- | --- | --- |
| A | Win at 5.00 | Different payout terms. |
| B | Top three at 2.00 | Matches the race, runner, terms and cutoff. |
| C | Top two at 2.30 | Third place would lose. |
| D | Top three at 2.10 | First observed two seconds after the cutoff. |
| E | Top three, suspended | No open offer. |
| F | Top three at 2.50 | Runner R07 in race 5. |
| G | Top three at 2.40 | Runner R09 in race 4. |

[Download the runnable SQLite example](racing/race-card.sql). Save it as `race-card.sql` and run it locally with SQLite. It requires no account or network connection.

```sh
sqlite3 -header -column :memory: < race-card.sql
```

Only source B returns `match`. In the first `VALUES` row, change `'PLACE', 3` to `'PLACE', 2` and run it again. Source C now matches. What if B suspends betting at 14:03:58? Add a comma after row 7 and paste this row before the closing parenthesis.

```sql
(8, 'B', 'NQ-R4', 'R07', 'PLACE', 3, '2026-09-12T14:03:58Z', 'suspended', NULL)
```

Return the target to top three. Now the 2.00 price is superseded and no offer matches. Change the suspension to 14:04:01 and the earlier observation counts again. The query checks the latest recorded state for each source and contract before testing availability. A tie at the latest time or a missing clock on that contract leaves the price unknown.

For your own feed, keep the provider’s race, market and selection identifiers alongside the scheduled start, quoted side, observation time, market status and number of paid places. Record withdrawals and suspensions as updates. A sample offer alone cannot establish that someone placed a bet at that price.

## Choose a source for the question

| Question | Where to look | What to check |
| --- | --- | --- |
| Where did the horse finish in a British race? | [British Horseracing Authority results](https://www.britishhorseracing.com/racing/results/) and [its guide to result fields](https://www.britishhorseracing.com/regulation/guide-to-handicapping/) | Match the date, course, race and runner. Starting price is a distinct result field. |
| What did an exchange show before the race? | [Betfair Historical Data](https://historicdata.betfair.com/) and its [feed specification](https://historicdata.betfair.com/files/Betfair-Historical-Data-Feed-Specification.pdf) | Check the available package, market ID, selection ID, number of winners, status and timestamp before choosing an archive. |
| Has ParlayAPI recently observed Sportsbet AU racing data? | [One-hour source activity report](https://parlay-api.com/v1/meta/parser-coverage?source=sportsbet_au&sport_key=horse_racing&window_hours=1) | Inspect the report time, selected window and any stale or error indicator. Look for an observed source before spending credits on a runner sample. |

**ParlayAPI, which the directory maintainer runs, could not verify racing prices in the December 24 check.** At **17:17 UTC on December 24, 2026**, the one-hour report above showed no source. Our [bookmaker list](https://parlay-api.com/v1/bookmakers) also marked Sportsbet AU as serving no data at that check. Do not sign up or buy a plan for this exercise. The SQLite example above needs no account.

Open the one-hour report again if you want to know whether that has changed. Once it shows an observed source, the filters are `bookmakers=sportsbet_au` and `markets=horse_win` on `/v1/sports/horse_racing/props`, with your key in the `X-API-Key` header. A request can cost up to three credits. It is normally free while a sport has no upcoming or running games, and the `x-requests-last` response header shows what a call cost. Check the race, runner and returned price, and [review plan terms](https://parlay-api.com/pricing) before you rely on the feed.
