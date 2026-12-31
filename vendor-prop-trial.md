# Ask two vendors to prove the same market

Send the same four questions to two sports-data suppliers before buying a feed. Each can return a reply link. Open the replies side by side, then ask for a redacted sample for every field that matters to your project.

<div id="vendor-trial" hidden>
<div id="choose-case">
<label for="case-id"><strong>What does your project need?</strong></label>
<select id="case-id"></select>
</div>
<h2 id="case-heading"></h2>
<p id="case-brief"></p>
<section id="supplier-request">
<h3>Send this test</h3>
<label for="ask-url">Send this link to both suppliers</label>
<input id="ask-url" type="text" readonly>
<button type="button" id="copy-ask">Copy request link</button>
</section>
<section id="supplier-answer">
<h3>Supplier reply</h3>
<p>Answer for one sample that meets the brief. “Can supply” means you can show the requested field. Send the evidence privately with your reply link.</p>
<div id="questions"></div>
<label for="reply-url">Reply link</label>
<input type="text" id="reply-url" placeholder="Choose an answer for each question" readonly>
<button type="button" id="copy-reply" disabled>Copy reply link</button>
</section>
<p id="copy-status" role="status"></p>
<section id="returned" hidden>
<h3>Returned supplier answers</h3>
<div id="reply-summary"></div>
</section>
<section id="compare">
<h2>Compare the replies</h2>
<p>Keep track of who sent each link. The links carry the case and four choices. Anyone can edit them. Vendor identity, private samples and usage rights need independent confirmation.</p>
<label for="supplier-a">Supplier A’s reply link</label><input id="supplier-a" type="text" autocomplete="off" spellcheck="false">
<label for="supplier-b">Supplier B’s reply link</label><input id="supplier-b" type="text" autocomplete="off" spellcheck="false">
<button type="button" id="compare-replies">Compare replies</button>
<button type="button" id="fictional-replies">Try two fictional replies</button>
<p id="compare-status" role="status"></p>
<div id="comparison"></div>
</section>
<aside id="lesson" hidden>
<strong>Try the directory maintainer’s ParlayAPI example</strong>
<p><a id="lesson-link" rel="noreferrer"></a></p>
<p>Check your exact fixture and market separately. A working example does not establish match coverage. No supplier answers are sent to ParlayAPI.</p>
</aside>
<p id="trial-error" role="status"></p>
</div>
<noscript><p>The interactive reply links need JavaScript. You can run the trial by email using the four questions below.</p></noscript>

## What happens at 1–1?

A supplier can return two team prices for a football match. Would a draw refund both stakes? For a regular three-way market you need a third price for the draw. For draw no bet, a draw refunds the stake. Ask for the settlement rule alongside the prices.

Choose a test above, or send the question below with your fixture details privately. Ask for a sample with the book, scheduled start, offer time and receipt time. Leave the answer unconfirmed if a field is missing.

- <span lang="es">LaLiga · ¿Puedes mostrar las cuotas de local, empate y visitante de la misma casa en una sola captura?</span>
- <span lang="fr">Ligue 1 · Pouvez-vous fournir les trois cotes 1N2 du même opérateur au même instant ?</span>
- <span lang="pt-BR">Brasileirão · As odds de mandante, empate e visitante são da mesma casa e da mesma captura?</span>
- <span lang="fr-CA">LNH · Au Québec, les deux cotes incluent-elles la prolongation et les tirs de barrage en saison régulière ?</span>

## Run the NBA points trial by email

Ask both suppliers for one pregame NBA player-points offer. Specify the same player, game, sportsbook, period, side and threshold in your private request.

1. Can you identify the game, player and sportsbook and distinguish a full-game offer from a quarter or half?
2. Can you give the exact line, Over or Under, quoted price and odds format from the same offer?
3. Can you identify when that quote was updated and when you received it, including the timezone for each?
4. Can you show how the same selection is identified on a second observation, including what happens if it disappears?

For each answer, ask the supplier to mark **Can supply**, **Cannot supply**, or **Unconfirmed**. For a claimed match, inspect the sample. A missing price, the opposite side of a line or an application polling clock answers a different question.

## Check a second observation

Did the Over get cheaper? In this fictional game, the first page offers Over 22.5 points at −105. The second has an Over at +110. That price is for **23.5 points**. The original 22.5 is still there at −120.

[Run the four-row comparison in SQLime](https://sqlime.org/#gist:6b6387b5f703b1752784b5efd66154ed). This browser version changes the Under at 22.5 from −100 to +100. Both pay 100 in profit on a winning stake of 100. A test for unequal numbers alone would send a second alert.

Only **Over 22.5** should trigger. For a winning 100-unit stake, profit falls from about 95.238 at −105 to 83.333 at −120. The final column shows the difference in profit, rounded **after** subtraction, so the change is **−11.90**. The two new 23.5 rows have no earlier price to compare.

In SQLime, remove the two dashes before `WHERE` and select **Run** to see just the change. Use the fictional inputs there and keep private supplier data on your machine.

### Run the original example locally

[Download the SQLite example](trial/player-points.sql) and save it as `player-points.sql`. Run this from the same folder with SQLite 3.30 or newer. The query includes all six quotes. It runs in memory without a key.

```sh
sqlite3 -header -csv :memory: < player-points.sql
```

Joining by game, player and book alone would give eight possible pairs. Only two match. Look for these four rows in the output.

| Selection | Earlier | Later | Result |
| --- | ---: | ---: | --- |
| Over 22.5 | −105 | −120 | Changed |
| Under 22.5 | −115 | −115 | Same price |
| Over 23.5 | Absent | +110 | Later only |
| Under 23.5 | Absent | −115 | Later only |

Ask each supplier to reproduce this test on two of its own observations. Match the period, side and line too. If the first page has a selection ID, keep it through the comparison. A missing match leaves the change unknown. The query flags duplicates and conflicting IDs as ambiguous.

Try deleting the period from both captures by replacing `'FULL' AS period` with `NULL AS period`. A database can group those two blanks together and report a price move from −105 to −120 even though one quote could be for the first half. The example now returns `ambiguous` and leaves the payout change blank. Use a stable player ID when two players share a name. Keep alternate markets separate and use the same UTC format as the example for both book timestamps.

### How much would a month of alerts cost?

Count the pages you need to **check** each time, even when no price moves. For example, the directory maintainer's ParlayAPI charges three credits per successful NBA props page, including empty pages. Here’s what six two-hour nights in a month would cost with no other usage, retries or extra scans.

- Every five minutes, two pages per check → 144 checks × 2 × 3 = **864 credits**. [Free covers 1,000](https://parlay-api.com/signup?utm_source=github_pages&utm_medium=directory&utm_campaign=nba_payout_sql&utm_content=free).
- Every 30 seconds, two pages → 1,440 × 2 × 3 = **8,640 credits**. [Starter covers 20,000 for $5 a month](https://parlay-api.com/signup?tier=starter&billing_interval=month&utm_source=github_pages&utm_medium=directory&utm_campaign=nba_payout_sql&utm_content=starter).
- Every 30 seconds, five pages → 1,440 × 5 × 3 = **21,600 credits**. [Pro covers 100,000 for $20 a month](https://parlay-api.com/signup?tier=pro&billing_interval=month&utm_source=github_pages&utm_medium=directory&utm_campaign=nba_payout_sql&utm_content=pro).

Check [your book and market](https://parlay-api.com/player-props-api) first. A faster check can return the same quote.

How many requests did it take to find both sides? [Price a month of NBA player points](https://jacobiusmakes.github.io/awesome-sports-betting-data/compare-odds-feeds/#nba-props-sql) with the directory maintainer’s ParlayAPI example. Count every page you had to fetch, including a successful empty page.

For a CSV you can open in a spreadsheet, [try the same fictional game in the maintainer’s ParlayAPI tool](https://jacobiusmakes.github.io/parlayapi-sheets/nba-prop-movement/). Choose **Try the example**, then **Download CSV**. The CSV contains the two comparable sides. The SQL also shows the two unmatched sides. Keep private vendor replies out of the example. The browser reader expects ParlayAPI files.

This directory is maintained by ParlayAPI. The worksheet applies the same questions to every supplier and produces no vendor ranking. [Browse the providers](https://jacobiusmakes.github.io/awesome-sports-betting-data/#odds-and-line-apis) or [read ParlayAPI’s player prop evaluation guide](https://parlay-api.com/player-props-api).

<script src="../vendor-prop-trial.js?v=leagues1" defer></script>
<style>
#vendor-trial{max-width:52rem;overflow-wrap:anywhere}
#vendor-trial #lesson{border-inline-start:.25rem solid currentColor;padding:.5rem 1rem;margin:1rem 0}
#vendor-trial #lesson p:last-child{margin-bottom:0}
#vendor-trial table{width:100%;table-layout:fixed;font-size:.94rem;line-height:1.42;border-collapse:collapse}
#vendor-trial tr{border-bottom:1px solid var(--bs-border-color,#939da7)}
#vendor-trial tbody th{font-weight:400}
#vendor-trial thead,#vendor-trial tbody tr:nth-child(even){background:var(--bs-tertiary-bg,#eceff2)}
#vendor-trial td{font-weight:600}
#vendor-trial #compare-status:not(:empty){margin:.5rem 0 .8rem;font-weight:600}
#vendor-trial button{border:1px solid currentColor;border-radius:.3rem;background:transparent;color:inherit}
#vendor-trial button:disabled{opacity:.55}
#vendor-trial button:not(:disabled):hover{text-decoration:underline}
#vendor-trial #compare-replies{background:#154aa0;color:white;border-color:#154aa0}
#vendor-trial th:first-child{width:48%}
#vendor-trial label{display:block;margin:.75rem 0 .2rem}
#vendor-trial input,#vendor-trial select{max-width:100%;border:1px solid currentColor;border-radius:.25rem;padding:.42rem .55rem;background:var(--bs-body-bg,white);color:inherit}
#vendor-trial input{width:100%}
#vendor-trial button{margin:.65rem .35rem .2rem 0;padding:.45rem .7rem}
#vendor-trial th,#vendor-trial td{padding:.4rem;vertical-align:top;overflow-wrap:anywhere}
#vendor-trial th{text-align:left}
#vendor-trial [hidden]{display:none}
</style>
