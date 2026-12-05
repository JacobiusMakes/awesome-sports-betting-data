# Horse racing data: which price belonged to this runner?

Lantern Bay finishes third at North Quay. One screen showed **5.00 to win**, another showed **2.00 for a top-three finish**, and a third showed **2.30 for a top-two finish**. Only the top-three selection paid in this fictional race. A results file can confirm third place. To establish which price a reader saw before the start, you also need a timestamped offer and its payout terms.

## Replay the price check

At 14:04:00 UTC a reader wanted the **top-three** price for runner **R07** in **race 4**. The seven fictional observations below are decimal back offers. Each comes from a different source. The runner number repeats in race 5.

| Source | What it offered | What the reader could use at 14:04:00 |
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

Only source B returns `match`. In the first `VALUES` row, change `'PLACE', 3` to `'PLACE', 2` and run it again. Source C now matches. For your own feed, keep the provider’s race, market and selection identifiers alongside the scheduled start, quoted side, observation time, market status and number of paid places. Record withdrawals and suspensions as updates. A sample offer alone cannot establish that someone placed a bet at that price.

## Choose a source for the question

| Question | Where to look | What to check |
| --- | --- | --- |
| Where did the horse finish in a British race? | [British Horseracing Authority results](https://www.britishhorseracing.com/racing/results/) and [its guide to result fields](https://www.britishhorseracing.com/regulation/guide-to-handicapping/) | Match the date, course, race and runner. Starting price is a distinct result field. |
| What did an exchange show before the race? | [Betfair Historical Data](https://historicdata.betfair.com/) and its [feed specification](https://historicdata.betfair.com/files/Betfair-Historical-Data-Feed-Specification.pdf) | Check the available package, market ID, selection ID, number of winners, status and timestamp before choosing an archive. |
| Has ParlayAPI recently observed Sportsbet AU racing data? | [One-hour source activity report](https://parlay-api.com/v1/meta/parser-coverage?source=sportsbet_au&sport_key=horse_racing&window_hours=1) | Inspect the report time, selected window and any stale or error indicator. Look for an observed source before spending credits on a runner sample. |

At **18:49 UTC on December 5, 2026**, the one-hour ParlayAPI report returned zero matching sources and an empty `by_book`. The [sport catalog](https://parlay-api.com/v1/sports?all=true) lists `horse_racing`. Current runner prices and UK race coverage remain unverified by that observation.

For a private evaluation of **Sportsbet AU win selections**, [review plan terms](https://parlay-api.com/pricing) before [creating an evaluation account](https://parlay-api.com/signup?utm_source=sports_data_directory&utm_medium=guide&utm_campaign=racing_market_check). A successful filtered page on the reviewed runner endpoint costs three credits even when empty. Use the source and market filters `bookmakers=sportsbet_au` and `markets=horse_win` on `/v1/sports/horse_racing/props`. Check the race, runner and returned price before accepting a feed for your project.
