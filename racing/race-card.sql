-- Fictional North Quay race card. Times are UTC on one date, decimal odds are back offers.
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
)
SELECT q.id, q.book, q.decimal_odds,
       CASE
           WHEN q.race <> t.race THEN 'different race'
           WHEN q.runner <> t.runner THEN 'different runner'
           WHEN q.seen_utc > t.cutoff_utc THEN 'after cutoff'
           WHEN q.status <> 'open' THEN 'suspended'
           WHEN q.market <> t.market OR q.places <> t.places THEN 'different payout terms'
           ELSE 'match'
       END AS decision
FROM quotes AS q CROSS JOIN target AS t
ORDER BY q.id;
