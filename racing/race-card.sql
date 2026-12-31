-- Fictional North Quay race card. Times are UTC on one date, decimal odds are back offers.
-- SQLite 3.30+. Use one source key per book, normalized race/runner identifiers,
-- and UTC YYYY-MM-DDTHH:MM:SSZ. Keep suspension rows in the same contract.
-- Change 'PLACE', 3 to 'WIN', 1 or 'PLACE', 2 to evaluate a different contract.
WITH
target(race, runner, market, places, cutoff_utc) AS (
    VALUES ('NQ-R4', 'R07', 'PLACE', 3, '2026-09-12T14:04:00Z')
),
quotes(id, book, race, runner, market, places, seen_utc, status, decimal_odds) AS (
    VALUES
      (1, 'A', 'NQ-R4', 'R07', 'WIN',   1, '2026-09-12T14:03:10Z', 'open', 5.00),
      (2, 'B', 'NQ-R4', 'R07', 'PLACE', 3, '2026-09-12T14:03:20Z', 'open', 2.00),
      (3, 'C', 'NQ-R4', 'R07', 'PLACE', 2, '2026-09-12T14:03:30Z', 'open', 2.30),
      (4, 'D', 'NQ-R4', 'R07', 'PLACE', 3, '2026-09-12T14:04:02Z', 'open', 2.10),
      (5, 'E', 'NQ-R4', 'R07', 'PLACE', 3, '2026-09-12T14:03:50Z', 'suspended', NULL),
      (6, 'F', 'NQ-R5', 'R07', 'PLACE', 3, '2026-09-12T14:03:40Z', 'open', 2.50),
      (7, 'G', 'NQ-R4', 'R09', 'PLACE', 3, '2026-09-12T14:03:45Z', 'open', 2.40)
),
-- Rank by observation time BEFORE checking whether the selection is still open.
states AS (
    SELECT q.*,
           CASE
             WHEN NULLIF(trim(q.book), '') IS NULL OR NULLIF(trim(q.race), '') IS NULL
               OR NULLIF(trim(q.runner), '') IS NULL OR q.market IS NULL
               OR q.places IS NULL THEN 'missing identity'
             WHEN q.race IS NOT t.race THEN 'different race'
             WHEN q.runner IS NOT t.runner THEN 'different runner'
             WHEN q.market IS NOT t.market OR q.places IS NOT t.places THEN 'different payout terms'
             WHEN t.cutoff_utc IS NULL OR strftime('%Y-%m-%dT%H:%M:%SZ', t.cutoff_utc, '+0 seconds')
                    IS NOT t.cutoff_utc THEN 'unknown time'
             WHEN q.seen_utc IS NULL OR strftime('%Y-%m-%dT%H:%M:%SZ', q.seen_utc, '+0 seconds')
                    IS NOT q.seen_utc THEN 'unknown time'
             WHEN q.seen_utc > t.cutoff_utc THEN 'after cutoff'
           END AS exclusion
    FROM quotes AS q CROSS JOIN target AS t
),
ranked AS (
    SELECT *,
           max(CASE WHEN exclusion IS NULL THEN seen_utc END) OVER contract AS latest,
           max(exclusion IS 'unknown time') OVER contract AS untimed,
           count(*) OVER (PARTITION BY book, race, runner, market, places, seen_utc) AS at_time
    FROM states
    WINDOW contract AS (PARTITION BY book, race, runner, market, places)
),
decisions AS (
    SELECT *,
           CASE
             WHEN exclusion IS NOT NULL THEN exclusion
             WHEN untimed THEN 'unknown time'
             WHEN seen_utc < latest THEN 'superseded'
             WHEN at_time > 1 THEN 'ambiguous'
             WHEN status = 'suspended' THEN 'suspended'
             WHEN status IS NOT 'open' THEN 'not confirmed open'
             WHEN typeof(decimal_odds) NOT IN ('integer', 'real')
               OR decimal_odds <= 1 OR decimal_odds > 1.7976931348623157e308 THEN 'invalid price'
             ELSE 'match'
           END AS decision
    FROM ranked
)
SELECT id, book, CASE WHEN decision = 'match' THEN decimal_odds END AS decimal_odds, decision
FROM decisions
ORDER BY id;
