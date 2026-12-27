-- Fictional soccer fixtures, quotes and tickets. ISO timestamps are UTC.
-- Only two different matches, regulation 1X2, cash stakes and ordinary win/loss
-- settlement are modeled. Returned amounts include the original stake.
CREATE TABLE games (
  id TEXT PRIMARY KEY, home TEXT NOT NULL, away TEXT NOT NULL,
  kickoff TEXT NOT NULL, final_home INTEGER, final_away INTEGER,
  CHECK ((final_home IS NULL) = (final_away IS NULL))
);
INSERT INTO games VALUES
  ('g1','Harbor','Pines','2026-05-15T19:00:00Z',2,1),
  ('g2','Vale','Bay','2026-05-15T19:30:00Z',0,1),
  ('g3','Field','Rovers','2026-05-15T20:00:00Z',NULL,NULL);

CREATE TABLE quotes (
  book TEXT NOT NULL, game TEXT NOT NULL REFERENCES games(id),
  side TEXT NOT NULL CHECK(side IN ('H','D','A')),
  source_utc TEXT NOT NULL, seen_utc TEXT NOT NULL,
  -- NULL here represents an explicit withdrawal, never a missing observation.
  decimal_price REAL CHECK(decimal_price IS NULL OR decimal_price > 1),
  PRIMARY KEY(book,game,side,source_utc,seen_utc)
);
INSERT INTO quotes VALUES
  ('Cedar','g1','H','2026-05-15T17:59:00Z','2026-05-15T17:59:02Z',1.80),
  ('Cedar','g2','A','2026-05-15T17:59:50Z','2026-05-15T17:59:53.500Z',1.90),
  ('Cedar','g2','H','2026-05-15T17:59:50Z','2026-05-15T17:59:58Z',2.10),
  ('Cedar','g3','A','2026-05-15T17:59:10Z','2026-05-15T17:59:12Z',1.75),
  ('Cedar','g1','H','2026-05-15T17:59:59Z','2026-05-15T18:00:06Z',1.95),
  ('Cedar','g2','A','2026-05-15T18:00:02Z','2026-05-15T18:00:04Z',NULL),
  ('Cedar','g2','A','2026-05-15T18:00:10Z','2026-05-15T18:00:11Z',1.92),
  ('Cedar','g2','A','2026-05-15T18:00:10Z','2026-05-15T18:00:12Z',1.96),
  ('Cedar','g2','A','2026-05-15T18:00:16Z','2026-05-15T18:00:18Z',2.00),
  ('Birch','g2','A','2026-05-15T17:58:00Z','2026-05-15T17:58:02Z',2.05);

CREATE TABLE cases (
  id INTEGER PRIMARY KEY, label TEXT NOT NULL, book TEXT NOT NULL, decision_utc TEXT NOT NULL,
  accepted INTEGER NOT NULL CHECK(accepted IN (0,1)),
  stake_cents INTEGER, ticket_price_milli INTEGER,
  CHECK (accepted=1 OR (stake_cents IS NULL AND ticket_price_milli IS NULL))
);
INSERT INTO cases VALUES
  (1,'Accepted winning ticket','Cedar','2026-05-15T18:00:00Z',1,1000,3200),
  (2,'Straight prices only','Cedar','2026-05-15T18:00:00Z',0,NULL,NULL),
  (3,'Second quote arrived late','Cedar','2026-05-15T17:59:53Z',0,NULL,NULL),
  (4,'Accepted losing ticket','Cedar','2026-05-15T18:00:00Z',1,1000,3500),
  (5,'Missing regulation result','Cedar','2026-05-15T18:00:00Z',1,1000,2900),
  (6,'Results only','Cedar','2026-05-15T17:58:30Z',0,NULL,NULL),
  (7,'Price withdrawn','Cedar','2026-05-15T18:00:07Z',0,NULL,NULL),
  (8,'Conflicting prices','Cedar','2026-05-15T18:00:12Z',0,NULL,NULL),
  (9,'Newer price received','Cedar','2026-05-15T18:00:18Z',0,NULL,NULL);

CREATE TABLE legs (
  case_id INTEGER NOT NULL REFERENCES cases(id),
  leg INTEGER NOT NULL CHECK(leg IN (1,2)), game TEXT NOT NULL REFERENCES games(id),
  side TEXT NOT NULL CHECK(side IN ('H','D','A')),
  PRIMARY KEY(case_id,leg), UNIQUE(case_id,game)
);
INSERT INTO legs VALUES
  (1,1,'g1','H'), (1,2,'g2','A'), (2,1,'g1','H'), (2,2,'g2','A'),
  (3,1,'g1','H'), (3,2,'g2','A'), (4,1,'g1','H'), (4,2,'g2','H'),
  (5,1,'g1','H'), (5,2,'g3','A'), (6,1,'g1','H'), (6,2,'g2','A'),
  (7,1,'g1','H'), (7,2,'g2','A'), (8,1,'g1','H'), (8,2,'g2','A'),
  (9,1,'g1','H'), (9,2,'g2','A');

-- Rank only the updates already received at the decision. Retain every
-- observation tied at the newest eligible source time, including withdrawals.
CREATE VIEW leg_evidence AS
-- Input contract: valid UTC YYYY-MM-DDTHH:MM:SS[.fraction]Z, zero padded.
-- Keep the whole second, then append only significant fraction digits.
-- This makes .5Z and .500Z equal without rounding to milliseconds.
WITH prices AS (
  SELECT *, substr(source_utc,1,19) || rtrim(substr(source_utc,21),'Z0') AS source_key,
            substr(seen_utc,1,19) || rtrim(substr(seen_utc,21),'Z0') AS seen_key
  FROM quotes
), decisions AS (
  SELECT *, substr(decision_utc,1,19) || rtrim(substr(decision_utc,21),'Z0') AS decision_key
  FROM cases
), fixtures AS (
  SELECT *, substr(kickoff,1,19) || rtrim(substr(kickoff,21),'Z0') AS kickoff_key
  FROM games
), visible AS (
  SELECT l.case_id, l.leg, l.game, l.side, c.decision_utc, c.decision_key, g.kickoff_key,
         g.final_home, g.final_away, q.source_key, q.decimal_price,
         dense_rank() OVER (
           PARTITION BY l.case_id, l.leg ORDER BY q.source_key DESC
         ) AS recency
  FROM legs AS l JOIN decisions AS c ON c.id=l.case_id JOIN fixtures AS g ON g.id=l.game
  LEFT JOIN prices AS q ON q.book=c.book AND q.game=l.game AND q.side=l.side
    AND q.source_key <= c.decision_key AND q.seen_key <= c.decision_key
    AND c.decision_key < g.kickoff_key
), latest AS (
  SELECT case_id, leg, game, side, decision_utc,
         CASE WHEN final_home IS NULL THEN NULL
              WHEN final_home > final_away THEN 'H'
              WHEN final_home < final_away THEN 'A'
              ELSE 'D' END AS final_side,
         CASE WHEN decision_key >= kickoff_key THEN 'outside pregame'
              WHEN source_key IS NULL THEN 'unseen'
              WHEN count(decimal_price) = 0 THEN 'withdrawn'
              WHEN count(decimal_price) != count(*) OR min(decimal_price) != max(decimal_price)
                THEN 'conflict'
              ELSE 'quoted' END AS quote_state,
         min(decimal_price) AS candidate
  FROM visible WHERE recency=1
  GROUP BY case_id, leg, game, side, decision_utc, decision_key, kickoff_key, final_home, final_away, source_key
)
SELECT case_id, leg, game, side, decision_utc, final_side,
       CASE WHEN quote_state='quoted' THEN candidate END AS observed_single, quote_state
FROM latest;

CREATE VIEW ticket_replay AS
WITH totals AS (
  SELECT case_id, count(*) AS legs, count(final_side) AS results_known,
         count(observed_single) AS singles_known,
         sum(CASE WHEN final_side != side THEN 1 ELSE 0 END) AS losing_legs,
         max(CASE WHEN leg=1 THEN observed_single END) *
         max(CASE WHEN leg=2 THEN observed_single END) AS product_of_singles
  FROM leg_evidence GROUP BY case_id
)
SELECT c.id, c.label, coalesce(t.results_known,0) AS results_known,
       coalesce(t.singles_known,0) AS singles_known,
       round(t.product_of_singles, 3) AS product_of_singles,
       c.ticket_price_milli / 1000.0 AS accepted_decimal,
       CASE WHEN c.accepted=0 OR coalesce(t.legs,0)!=2 THEN NULL
            WHEN t.losing_legs>0 THEN 0
            WHEN t.results_known=2 THEN (c.stake_cents*c.ticket_price_milli+500)/1000
            END AS gross_return_cents
FROM cases AS c LEFT JOIN totals AS t ON t.case_id=c.id;
