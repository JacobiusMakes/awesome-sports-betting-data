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
  decimal_price REAL NOT NULL CHECK(decimal_price > 1),
  PRIMARY KEY(book,game,side,source_utc,seen_utc)
);
INSERT INTO quotes VALUES
  ('Cedar','g1','H','2026-05-15T17:59:00Z','2026-05-15T17:59:02Z',1.80),
  ('Cedar','g2','A','2026-05-15T17:59:50Z','2026-05-15T17:59:58Z',1.90),
  ('Cedar','g2','H','2026-05-15T17:59:50Z','2026-05-15T17:59:58Z',2.10),
  ('Cedar','g3','A','2026-05-15T17:59:10Z','2026-05-15T17:59:12Z',1.75),
  ('Cedar','g1','H','2026-05-15T17:59:59Z','2026-05-15T18:00:06Z',1.95),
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
  (6,'Results only','Cedar','2026-05-15T17:58:30Z',0,NULL,NULL);

CREATE TABLE legs (
  case_id INTEGER NOT NULL REFERENCES cases(id),
  leg INTEGER NOT NULL CHECK(leg IN (1,2)), game TEXT NOT NULL REFERENCES games(id),
  side TEXT NOT NULL CHECK(side IN ('H','D','A')),
  PRIMARY KEY(case_id,leg), UNIQUE(case_id,game)
);
INSERT INTO legs VALUES
  (1,1,'g1','H'), (1,2,'g2','A'), (2,1,'g1','H'), (2,2,'g2','A'),
  (3,1,'g1','H'), (3,2,'g2','A'), (4,1,'g1','H'), (4,2,'g2','H'),
  (5,1,'g1','H'), (5,2,'g3','A'), (6,1,'g1','H'), (6,2,'g2','A');

CREATE VIEW leg_evidence AS
SELECT l.case_id, l.leg, l.game, l.side, c.decision_utc,
       CASE WHEN g.final_home IS NULL THEN NULL
            WHEN g.final_home > g.final_away THEN 'H'
            WHEN g.final_home < g.final_away THEN 'A'
            ELSE 'D' END AS final_side,
       (SELECT q.decimal_price FROM quotes AS q
        WHERE q.book=c.book AND q.game=l.game AND q.side=l.side
          AND q.source_utc <= c.decision_utc AND q.seen_utc <= c.decision_utc
          AND c.decision_utc < g.kickoff
        ORDER BY q.source_utc DESC, q.seen_utc DESC LIMIT 1) AS observed_single
FROM legs AS l JOIN cases AS c ON c.id=l.case_id JOIN games AS g ON g.id=l.game;

CREATE VIEW ticket_replay AS
WITH totals AS (
  SELECT case_id, count(*) AS legs, count(final_side) AS results_known,
         count(observed_single) AS singles_known,
         sum(CASE WHEN final_side != side THEN 1 ELSE 0 END) AS losing_legs,
         max(CASE WHEN leg=1 THEN observed_single END) *
         max(CASE WHEN leg=2 THEN observed_single END) AS product_of_singles
  FROM leg_evidence GROUP BY case_id
)
SELECT c.id, c.label, t.results_known, t.singles_known,
       round(t.product_of_singles, 3) AS product_of_singles,
       c.ticket_price_milli / 1000.0 AS accepted_decimal,
       CASE WHEN c.accepted=0 OR t.legs!=2 THEN NULL
            WHEN t.losing_legs>0 THEN 0
            WHEN t.results_known=2 THEN (c.stake_cents*c.ticket_price_milli+500)/1000
            END AS gross_return_cents
FROM cases AS c JOIN totals AS t ON t.case_id=c.id;
