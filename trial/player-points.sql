-- Did the price move on the same player prop? Run in SQLite 3.30 or newer.
-- Fictional NBA example. Earlier has two sides. Later has four.
-- A join on game, player and book alone yields 2 x 4 = 8 candidate pairs.
-- Only two match. Both new 23.5 sides must remain visible as later_only.
--
-- To use your own data, replace the quotes CTE with one row per side (over or under).
-- Use two captures from ONE supplier. Normalize active quotes to integer
-- American odds (absolute value from 100 to 100000000), whole or half-point lines and UTC YYYY-MM-DDTHH:MM:SSZ.
-- Require all identity fields. Use a stable player key if names can collide.
-- Keep absent selection IDs as NULL. updated_utc is the book's timestamp.
-- Keep your own receipt times separately to measure delivery.
WITH
example(snapshot, line, side, selection_id, american, updated_utc) AS (
  VALUES
    ('earlier', 22.5, 'over',  'example-A', -105, '2026-12-17T15:00:00Z'),
    ('earlier', 22.5, 'under', NULL,        -115, '2026-12-17T15:00:00Z'),
    ('later',   22.5, 'over',  'example-A', -120, '2026-12-18T16:00:00Z'),
    ('later',   22.5, 'under', NULL,        -115, '2026-12-18T16:00:00Z'),
    ('later',   23.5, 'over',  'example-B', +110, '2026-12-18T16:00:00Z'),
    ('later',   23.5, 'under', NULL,        -115, '2026-12-18T16:00:00Z')
),
quotes AS (
  SELECT 'sample' AS event_id, '2026-12-18' AS game_date,
         'Moons' AS away, 'Stars' AS home, 'fanduel' AS book,
         'Ari Vale' AS player, 'player_points' AS market, 'FULL' AS period,
         example.*
  FROM example
),
-- Retain the union of observed sides, including those missing on one page.
-- MAX extracts a single value. Suppress it below if the side was duplicated.
paired AS (
  SELECT event_id, game_date, away, home, book, player, market, period, line, side,
         count(*)          FILTER (WHERE snapshot = 'earlier') AS n_first,
         count(*)          FILTER (WHERE snapshot = 'later')   AS n_last,
         max(selection_id) FILTER (WHERE snapshot = 'earlier') AS first_id,
         max(selection_id) FILTER (WHERE snapshot = 'later')   AS last_id,
         max(american)     FILTER (WHERE snapshot = 'earlier') AS first_price,
         max(american)     FILTER (WHERE snapshot = 'later')   AS last_price,
         max(updated_utc)  FILTER (WHERE snapshot = 'earlier') AS first_time,
         max(updated_utc)  FILTER (WHERE snapshot = 'later')   AS last_time
  FROM quotes
  GROUP BY event_id, game_date, away, home, book, player, market, period, line, side
),
classified AS (
SELECT event_id, game_date, away, home, book, player, market, period, line, side,
       CASE WHEN n_first = 1 THEN first_id    END AS earlier_id,
       CASE WHEN n_last  = 1 THEN last_id     END AS later_id,
       CASE WHEN n_first = 1 THEN first_price END AS earlier_price,
       CASE WHEN n_last  = 1 THEN last_price  END AS later_price,
       CASE WHEN n_first = 1 THEN first_time  END AS earlier_utc,
       CASE WHEN n_last  = 1 THEN last_time   END AS later_utc,
       CASE
         -- GROUP BY puts two missing values together. That cannot identify a prop.
         WHEN nullif(trim(event_id), '') IS NULL OR nullif(trim(book), '') IS NULL
           OR nullif(trim(away), '') IS NULL OR nullif(trim(home), '') IS NULL
           OR nullif(trim(player), '') IS NULL OR nullif(trim(period), '') IS NULL
           OR nullif(trim(market), '') IS NULL OR side IS NULL OR side NOT IN ('over', 'under')
           OR game_date IS NULL OR date(game_date, '+0 days') IS NOT game_date
           OR typeof(line) NOT IN ('integer','real') OR line < 0
           OR line * 2 != CAST(line * 2 AS INTEGER)
           OR trim(first_id) = '' OR trim(last_id) = '' THEN 'ambiguous'
         WHEN n_first > 1 OR n_last > 1 THEN 'ambiguous'
         WHEN n_first = 0 THEN 'later_only'
         WHEN n_last = 0 THEN 'earlier_only'
         -- SQLite IS NOT permits two absent IDs but rejects a one-sided ID.
         WHEN first_id IS NOT last_id THEN 'ambiguous'
         WHEN first_time IS NULL OR last_time IS NULL OR last_time < first_time THEN 'ambiguous'
         WHEN strftime('%Y-%m-%dT%H:%M:%SZ', first_time, '+0 seconds') IS NOT first_time
           OR strftime('%Y-%m-%dT%H:%M:%SZ', last_time, '+0 seconds') IS NOT last_time THEN 'ambiguous'
         WHEN typeof(first_price) NOT IN ('integer', 'real')
           OR typeof(last_price) NOT IN ('integer', 'real')
           OR first_price != CAST(first_price AS INTEGER) OR last_price != CAST(last_price AS INTEGER)
           OR first_price NOT BETWEEN -100000000 AND 100000000
           OR last_price NOT BETWEEN -100000000 AND 100000000
           OR first_price BETWEEN -99 AND 99 OR last_price BETWEEN -99 AND 99 THEN 'ambiguous'
         -- American +100 and -100 both pay 100 on a winning stake of 100.
         WHEN first_price IN (-100, 100) AND last_price IN (-100, 100) THEN 'same_price'
         WHEN first_price = last_price THEN 'same_price'
         WHEN first_time = last_time THEN 'ambiguous'
         ELSE 'changed'
       END AS status
FROM paired
)
-- Change in net profit for a winning 100-unit stake, later minus earlier.
-- A missing or ambiguous comparison has no delta. Round only the difference.
SELECT classified.*,
       CASE WHEN status IN ('changed', 'same_price') THEN ROUND(
         (CASE WHEN later_price > 0 THEN later_price ELSE -10000.0 / later_price END)
         - (CASE WHEN earlier_price > 0 THEN earlier_price ELSE -10000.0 / earlier_price END), 2)
       END AS profit_change_per_100
FROM classified
ORDER BY event_id, game_date, away, home, book, player, market, period, line, side;
