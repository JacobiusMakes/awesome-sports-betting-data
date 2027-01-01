# Awesome Sports Betting Data [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

> Odds APIs, historical datasets, open-source tools, models, and communities for sports betting and prediction market data.

A curated index for people who work with sports betting data: modelers, developers, researchers, and students. The previous index of this space, ianalloway/awesome-sports-betting, was archived in July 2026; this list aims to keep a living, fair, and link-checked index for the category.

The maintainer is the founder of ParlayAPI ([plans and prices](https://parlay-api.com/pricing)), one of the odds APIs listed here, and several examples and tools on this page are from ParlayAPI. See Disclosure at the end.

[Find a resource by name, topic or publisher](https://jacobiusmakes.github.io/awesome-sports-betting-data/download-directory/#search-the-directory). Narrow the results by category, share the search or save matching entries as CSV.

[Download the directory as CSV, JSON or SQLite](https://jacobiusmakes.github.io/awesome-sports-betting-data/download-directory/) to filter resources by category, or [compare two resources in a spreadsheet](https://jacobiusmakes.github.io/awesome-sports-betting-data/download-directory/#compare-two-resources).

[Ask two vendors to prove the same market](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/). Compare their replies or [run the SQLite player points exercise](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/#check-a-second-observation) in your browser. Which of four rows should trigger a price alert?

What happens if it’s 1–1 after regulation? Test a supplier’s settlement rules. [LaLiga · 1X2](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/#ask/laliga) · [Ligue 1 · 1N2](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/#ask/ligue1) · [Brasileirão Série A · 1X2](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/#ask/brasileirao) · [LNH · Québec · Vainqueur du match](https://jacobiusmakes.github.io/awesome-sports-betting-data/vendor-prop-trial/#ask/lnh)

[Suggest a resource or correct a listing](https://github.com/JacobiusMakes/awesome-sports-betting-data/issues/new?template=directory-resource.yml) with a public GitHub issue.

Entries within each section are alphabetical. Vendors, including direct competitors of each other, are listed on equal footing with neutral one-line descriptions. See the Disclosure section for who maintains this list.

Betting involves real financial risk and most bettors lose money. If gambling is causing you or someone you know harm, free and confidential help exists: in the US, call or text 1-800-MY-RESET. More resources are in the Responsible Gambling section below.

## Contents

- [Odds and Line APIs](#odds-and-line-apis)
- [Historical Datasets](#historical-datasets)
- [Open Source Tools and Scanners](#open-source-tools-and-scanners)
- [Modeling Books and Courses](#modeling-books-and-courses)
	- [Books](#books)
	- [Courses and Conferences](#courses-and-conferences)
	- [Blogs and Video](#blogs-and-video)
- [Prediction Market APIs](#prediction-market-apis)
- [MCP Servers and AI Agent Tools](#mcp-servers-and-ai-agent-tools)
- [Communities](#communities)
- [Responsible Gambling](#responsible-gambling)
- [Disclosure](#disclosure)

## Odds and Line APIs

The APIs come first. Ways to compare two feeds and the maintainer's worked examples follow the list.

- [Arbifold Odds API](https://arbifold.com/api/) - Australian sports and racing odds API with player props, bookmakers' own same game multi prices, closing prices and results.
- [Betfair Exchange](https://betfair-datascientists.github.io/) - Official automation hub for the Betfair Exchange API, with tutorials, models, and data access guides.
- [Cloudbet API](https://www.cloudbet.com/api/) - Odds feed and betting API from a crypto sportsbook.
- [dino.markets](https://dino.markets/) - Sports odds API with prices from sportsbooks and prediction markets, over REST or MCP, free to start.
- [Genius Sports](https://developer.geniussports.com/) - Enterprise official league data and odds feeds, sales led.
- [KashRock](https://www.kashrock.com/docs) - Esports match data, odds and player props.
- [LSports](https://www.lsports.eu/) - Enterprise pre-match and in-play odds feeds for operators.
- [Odds API](https://odds-api.net/) - Pre-match sports and racing odds with REST snapshots and line movement over SSE and WebSocket.
- [Odds-API.io](https://odds-api.io/) - REST and WebSocket odds aggregator with value bet and arbitrage endpoints.
- [OddsBlaze](https://oddsblaze.com/) - Sportsbook odds API with pricing tiered by data latency.
- [OddsGrid](https://oddsgrid.dev/) - Soccer odds API with pre-match and live prices, closing odds, price history and match statistics over REST, with a free test key for core markets and paid plans.
- [OddsPapi](https://oddspapi.io/) - Odds aggregator with a free tier and flat per-request pricing.
- [OddsRelay](https://oddsrelay.io/) - Bookmaker prices across regions, with UK and Irish odds matched to exchange lay prices.
- [OddsSocket](https://oddssocket.com/) - Sports odds API with bookmakers from 54 countries over REST and WebSocket, with a free REST plan for two bookmakers.
- [OpticOdds](https://opticodds.com/) - Enterprise push odds feed built for trading desks and operators, sales led.
- [ParlayAPI](https://parlay-api.com/) - Sports odds API with player props and a public preview for comparing moneyline prices and timestamps across bookmakers without a key.
- [Pinnacle API](https://pinnacleapi.github.io/) - Documentation for Pinnacle's B2B betting API, a common reference for sharp lines.
- [PinnFeed](https://pinnfeed.io/) - Pinnacle odds over REST and WebSocket with closing lines and price changes.
- [PinnRadar](https://pinnradar.com/) - Pinnacle pre-match and live odds over REST, WebSocket and SSE.
- [PropLine](https://prop-line.com/) - Sportsbook odds and player props with results graded against box scores.
- [PuntersEdge](https://puntersedge.online/api) - Australian racing and sports odds API with results and a closing-line archive.
- [SharpAPI](https://sharpapi.io/) - Streaming odds API with built-in EV and arbitrage detection.
- [Smarkets API](https://docs.smarkets.com/) - REST API for the Smarkets betting exchange.
- [Sportradar](https://developer.sportradar.com/) - Enterprise sports data provider with odds, probabilities, and official feeds.
- [Sports Odds API on Apify](https://apify.com/publicrecords/sports-odds-api) - Game-level prices from Kambi-powered sportsbooks, organized by bookmaker and outcome.
- [SportsAPIs.dev](https://sportsapis.dev/) - Independent directory comparing sports and odds APIs.
- [SportsDataHQ](https://sportsdatahq.com/docs) - Sports data APIs for play-by-play, sportsbook odds and player props.
- [SportsDataIO](https://sportsdata.io/) - Sports data and odds feeds aimed at media and enterprise products.
- [SportsGameOdds](https://sportsgameodds.com/) - Odds API priced per event rather than per market.
- [The Odds API](https://the-odds-api.com/) - Long-running self-serve odds API across many sports and bookmakers, with a free tier; the default in many tutorials.
- [TheRundown](https://therundown.io/) - Odds and scores API that also carries Kalshi and Polymarket markets.
- [Unabated API](https://unabated.com/odds-api/enterprise) - Low-latency odds API from the Unabated team, aimed at professional bettors.

[Compare two odds feeds](compare-odds-feeds.md) using one fixture, quote age and request duration. [Check two books twice](https://jacobiusmakes.github.io/parlayapi-collections/two-books/?via=directory) to see which NBA prices changed in the maintainer’s ParlayAPI demo. [Identify the favorite when both prices are negative](compare-odds-feeds.md#which-team-is-favored-when-both-prices-are-negative). [Test a five-point finish](compare-odds-feeds.md#one-point-two-outcomes) to catch a missing spread in your import. [Download the trial worksheet](https://jacobiusmakes.github.io/awesome-sports-betting-data/feed-trial-worksheet.txt) to record both results. For a public example from seven APIs, [query observed HTTP statuses and response times by date](https://jacobiusmakes.github.io/awesome-sports-betting-data/sports-api-timing-history/).

[Test a football feed in Python](compare-odds-feeds.md#can-three-prices-still-leave-a-market-incomplete). Everton moves from 23.95% to 18.65% in the calculation when you include the draw. Catch the case where the draw belongs to a different bookmaker. Includes Spanish and Brazilian Portuguese examples.

Three sources priced Vancouver at +195. What would you lose by keeping just one row? Check the Kings’ price in the maintainer’s ParlayAPI example. [NHL odds in Python](https://jacobiusmakes.github.io/parlayapi-collections/nhl-odds-api/#vancouver) · [Cotes de la LNH en Python](https://jacobiusmakes.github.io/parlayapi-collections/nhl-odds-api/#canucks).

Switching from The Odds API? The same game can have different IDs in each feed. [Run a fictional NBA moneyline comparison](https://parlay-api.com/migrate-from-the-odds-api?utm_source=github&utm_medium=directory&utm_campaign=directory_fixture_match&utm_content=odds_and_line_apis#local-migration-check) with the directory maintainer’s ParlayAPI example. It runs locally without a key.

Building a scoreboard for the NBA, NFL and NHL? Compare The Odds API and ParlayAPI at [one minute between checks](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/1/8/30/3/h2h-spreads-totals) or [five minutes between checks](https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/#schedule-v1/nba/5/8/30/3/h2h-spreads-totals). With three markets per league, eight hours a day for 30 days, that changes 43,200 calls to 8,640. A price can move and come back between polls. The directory maintainer runs ParlayAPI.

Before slowing the scoreboard down, [check for duplicate requests](https://jacobiusmakes.github.io/parlayapi-collections/odds-request-audit/). If the scoreboard and an alert fetch the same odds at the same instant, one response may serve both when permissions and timing allow. Run the check locally on redacted logs.

[Compare odds API costs per 1,000 usable results](https://jacobiusmakes.github.io/awesome-sports-betting-data/compare-odds-feeds/#feed-trial-cost). Enter two monthly fees and your trial results. For player props, [see how one extra page can change the monthly plan](https://jacobiusmakes.github.io/awesome-sports-betting-data/compare-odds-feeds/#nba-props-schedule) in the maintainer’s ParlayAPI example.

[Time two odds streams](compare-odds-feeds.md#time-two-odds-streams) to see which delivers a usable price first. A connection can open before a price arrives.

## Historical Datasets

[Check a racing price against the race and runner](horse-racing-data.md). Replay seven fictional win and place quotes with one time cutoff.

[Can historical results tell you what a parlay would have paid?](historical-parlay-replay.md) Run nine examples in SQLite. Watch a 1.90 price disappear from the replay when a withdrawal arrives, then check what happens when two prices share a timestamp.

[How did one round produce 84 winning triples?](historical-parlay-replay.md#how-did-one-round-produce-84-winning-triples) Replay overlapping home wins in La Liga and Ligue 1 with Python. Includes notes in Spanish and French.

[Which 118 games fall outside the archive?](historical-parlay-replay.md#how-many-brazilian-games-fall-outside-the-archive) Run a Python check on two bookmakers, or repeat it in Sheets for [Liga MX and LaLiga in Spanish](https://jacobiusmakes.github.io/parlayapi-sheets/es/cuotas-historicas-liga-mx/) and [Série A in Portuguese](https://jacobiusmakes.github.io/parlayapi-sheets/pt-br/odds-historicas-brasileirao/).

[Count the games in a Brasileirão backtest](https://github.com/openfootball/football.json/blob/3b8066e9c5825a84536185b8f11482cee3c7cb97/2025/br.1.json). OpenFootball lists 300 Série A fixtures from May 1 through November 30, 2025. [Compare archive dates in Portuguese](https://jacobiusmakes.github.io/parlayapi-collections/brasileirao/) for that window, then check each fixture for the market and price you need.

[Explore a Serie A matchday](https://jacobiusmakes.github.io/parlayapi-notebooks/serie-a-draws/). Filter full-time draws and missing scores, or download the 380-fixture SQLite file.

[Download 1,359 NFL games with moneylines and scores](https://jacobiusmakes.github.io/parlayapi-notebooks/nfl-favorites/#data). Replay the 2021–2025 regular seasons in Python and inspect how picking 900 winners in 1,350 decisions still lost 39.85 units at the recorded prices.

[Check Super Bowl favorites against the nflverse schedule](https://jacobiusmakes.github.io/parlayapi-notebooks/super-bowl-spreads/). Compare the listed line with each final score in a 27-game CSV or open the linked graph in CODAP.

[Which forecasts made the deadline?](https://jacobiusmakes.github.io/parlayapi-notebooks/forecast-cutoff/) Test a 30-minute cutoff on archived NBA, NFL and MLB forecasts. Download the Python script to check the scores.

- [Beat the Bookie](https://www.kaggle.com/datasets/austro/beat-the-bookie-worldwide-football-dataset) - Kaggle dataset of roughly half a million football matches with closing odds from dozens of bookmakers.
- [BET Intelligence calibration data](https://betintell.com/are-betting-odds-accurate/) - Download probability-band counts and observed win rates for NFL closing favorites and outcomes in a multi-sport sample.
- [BetBase Football Outcome Explorer](https://betbase.site/en/tools/football-outcome-explorer) - Filter home wins, draws and away wins across five European leagues from 2020/21 to 2023/24 and download season counts as CSV.
- [Betfair Hub Data Listing](https://betfair-datascientists.github.io/data/dataListing/) - Historical Betfair Exchange pricing data, indexed on the official automation hub.
- [British Horseracing Authority Results](https://www.britishhorseracing.com/racing/results/) - Official British racing results searchable by date and course.
- [FiveThirtyEight Data](https://github.com/fivethirtyeight/data) - Archive of the datasets behind FiveThirtyEight's sports forecasts, including Elo ratings.
- [Football-Data.co.uk](https://www.football-data.co.uk/) - Free CSVs of historical football results and bookmaker odds going back decades.
- [Kaggle March Machine Learning Mania](https://www.kaggle.com/competitions/march-machine-learning-mania-2025) - Annual NCAA basketball prediction competition with rich historical tournament data.
- [Leo graded game archive](https://huggingface.co/datasets/flychico/leo-graded-predictions-2026) - New Dawn Horizon’s NFL, NBA and MLB game probabilities with save times and results. Some MLB rows lack final scores.
- [Match Charting Project](https://github.com/JeffSackmann/tennis_MatchChartingProject) - Crowdsourced shot-by-shot tennis match data.
- [MLB Bullpen Workload](https://apify.com/o19750120/mlb-season-pitching-bullpen-data) - Historical MLB reliever workloads for 2023–2025 and 2025 starting pitcher data derived from Retrosheet.
- [MoneyPuck](https://moneypuck.com/) - NHL win probabilities with downloadable shot-level data.
- [NeuPortal Forecast Ledger](https://huggingface.co/datasets/neuportal/neuportal-forecast-ledger) - Polymarket forecasts with prices at call time and outcomes for resolved questions, including 178 sports forecasts in a mostly weather dataset.
- [NFL Game Weather](https://github.com/smartprophq/nfl-game-weather) - Precipitation, gusts and wind direction for NFL games since 2014, keyed to nflverse game IDs.
- [nflverse](https://github.com/nflverse/nflverse-data) - Public NFL schedules with final scores and point spreads, plus play-by-play and rosters.
- [Odds Portal](https://www.oddsportal.com/) - Browsable archive of closing odds across many bookmakers and leagues.
- [OpenFootball](https://github.com/openfootball/football.json) - Public-domain league fixtures and results in JSON, organized by season and competition.
- [Retrosheet](https://www.retrosheet.org/) - Play-by-play accounts of MLB games reaching back to the 19th century.
- [SportsDataverse](https://www.sportsdataverse.org/) - Family of open-source sports data packages across R, Python, and Node.
- [StatsNext NHL advanced stats](https://statsnext.com/nhl/advanced) - Current-season NHL skater rates per 60 minutes and goalie save percentages by game situation.
- [Steezanomics November 2026 Prop Price Study](https://steezanomics.com/learn/sportsbook-player-prop-prices-november-2026/) - Pregame price comparisons for NFL, NBA and NHL player props, with a downloadable table of bookmaker-level results and denominators.
- [Tabularium](https://tabularium.markets/) - Kalshi and Polymarket order books and trades, sportsbook odds and results on shared game IDs for the NFL, NBA, NHL, college football, soccer, tennis and UFC, by REST API, Parquet files or MCP server. UFC odds go back to 2007 and results to 1993; NFL, NBA, NHL, college football and soccer order books start in December 2026. Free plan with UFC results and one full event; paid plans for the rest.
- [Tennis Abstract](https://www.tennisabstract.com/) - Jeff Sackmann's tennis stats site with open match-level data.
- [Tennis-Data.co.uk](http://www.tennis-data.co.uk/) - Free CSVs of historical ATP and WTA results with bookmaker odds.
- [TrackQuant Open Sports Benchmarks](https://github.com/lrw98/trackquant-open-sports-benchmarks) - Public out-of-sample horse racing calibration samples (UK/IE 60-day CSV, HK 10-season track/draw bias, AU/JP/FR walk-forward logs) and NBA/MLB Monte Carlo simulation recaps.
- [World Cup Score Explorer](https://parlay-api.com/tools/world-cup-scorelines) - ParlayAPI dataset of 360 matches from five men's World Cups, with regulation, extra-time and shoot-out scores derived from OpenFootball.

## Open Source Tools and Scanners

- [betfairlightweight](https://github.com/betcode-org/betfair) - Python client for the Betfair Exchange API.
- [betting-model-starter](https://github.com/JacobiusMakes/betting-model-starter) - ParlayAPI’s Python template for modeling home margins and grading spreads on fictional basketball games.
- [bonus-nko-cash-combinations](https://github.com/smnmrnv/bonus-nko-cash-combinations) - JavaScript reference for decimal-odds combinations with per-line rounding, pending returns, and separate unrounded fold sums.
- [closing-line-value](https://github.com/JacobiusMakes/closing-line-value) - ParlayAPI’s one-file Python tool for no-vig odds, closing line value, and Brier and log loss against the no-vig close. Runs offline on fictional examples.
- [fggguide-betting-calculators](https://github.com/johnnyangelcoder/fggguide-betting-calculators) - JavaScript functions for settling football Asian handicaps and goal totals, including split stakes on quarter lines.
- [flumine](https://github.com/betcode-org/flumine) - Betting trading framework built on top of betfairlightweight.
- [ha-sports-odds](https://github.com/JacobiusMakes/ha-sports-odds) - ParlayAPI’s Home Assistant integration that shows the next game, spread, total, best moneyline and win chance of chosen teams as sensors.
- [implied](https://github.com/opisthokonta/implied) - R package implementing several methods for converting bookmaker odds into proper probabilities.
- [OddsHarvester](https://github.com/jordantete/OddsHarvester) - Scraper for collecting odds and results from OddsPortal.
- [oddsapiR](https://github.com/sportsdataverse/oddsapiR) - R wrapper for The Odds API, part of the SportsDataverse project.
- [parlayapi-arb-scanner](https://github.com/JacobiusMakes/parlayapi-arb-scanner) - Python scanner for comparing complete moneyline outcomes across selected books. Includes a three-way soccer replay with decimal and American prices.
- [parlayapi-discord-bot](https://github.com/JacobiusMakes/parlayapi-discord-bot) - Personal Discord assistant with owner-only replies. Includes an offline soccer example comparing home, away and draw prices across three fictional bookmakers.
- [parlayapi-line-shopper](https://github.com/JacobiusMakes/parlayapi-line-shopper) - Python terminal tool for comparing prices on matched outcomes across bookmakers. Includes a four-quote offline basketball example and JSON output.
- [parlayapi-odds-action](https://github.com/JacobiusMakes/parlayapi-odds-action) - GitHub Action for private repositories that fetches odds with the owner’s ParlayAPI key. Includes a fictional NBA workflow rehearsal that runs locally.
- [penaltyblog](https://github.com/martineastwood/penaltyblog) - Python package with football modeling, team ratings, and odds utilities.
- [shin](https://github.com/mberk/shin) - Python implementation of Shin's method for computing implied probabilities from odds.
- [sports-betting](https://github.com/georgedouzas/sports-betting) - Python toolbox with betting datasets, backtesting, and value bet estimation.

## Modeling Books and Courses

[Run a basketball model in Colab](https://colab.research.google.com/github/JacobiusMakes/betting-model-starter/blob/main/04-nba-spread-model.ipynb). Train on two fictional seasons, test on the third, then see how a four-point win grades at −3.5, −4 and −4.5.

**Could you have made the prediction in time?** Filter the [NeuPortal CSV](https://huggingface.co/datasets/neuportal/neuportal-forecast-ledger/blob/cd4b69340850825773f017c4d47ab6c54a772151/forecasts.csv) to `track = sports`. Of 178 forecasts, 165 have outcomes. Add `sealed_before_resolution = true` to those 165 and only 125 remain. For the other 40, the file’s timestamps can’t establish that the forecast existed before the result.

### Books

- [Monte Carlo or Bust](https://www.amazon.com/Monte-Carlo-Bust-Simulations-Aspiring/dp/0857304852) - Joseph Buchdahl on using simple simulations to judge betting systems, tipsters, and your own results.
- [Sharp Sports Betting](https://www.amazon.com/Sharp-Sports-Betting-Stanford-Wong/dp/1944877541) - Stanford Wong's classic on the math of pointspreads, parlays, teasers, and props.
- [Squares and Sharps, Suckers and Sharks](https://www.amazon.com/Squares-Sharps-Suckers-Sharks-Psychology-ebook/dp/B01GSNQ876) - Joseph Buchdahl on the science, psychology, and philosophy of gambling markets.
- [Statistical Sports Models in Excel](https://www.amazon.com/Statistical-Sports-Models-Excel-Andrew/dp/1079013458) - Andrew Mack's hands-on modeling workbook, a common starting point for new modelers.
- [The Logic of Sports Betting](https://www.amazon.com/Logic-Sports-Betting-Ed-Miller/dp/1096805723) - Ed Miller and Matthew Davidow on how sportsbooks make lines and how sharp bettors respond.

### Courses and Conferences

- [Carnegie Mellon Sports Analytics Conference](https://www.stat.cmu.edu/cmsac/) - Academic conference on statistics in sport, with student research competitions.
- [Historical Match Odds Notebook](https://github.com/JacobiusMakes/parlayapi-notebooks/tree/main/labs/historical-match) - ParlayAPI lesson on matching football fixtures and checking home, draw and away closing prices using fictional rows or an authorized local season CSV.
- [MIT Sloan Sports Analytics Conference](https://www.sloansportsconference.com/) - The largest sports analytics conference, with openly published research papers.
- [Sports Performance Analytics Specialization](https://www.coursera.org/specializations/sports-analytics) - University of Michigan course series on building sports prediction models.

### Blogs and Video

- [Circles Off](https://www.youtube.com/@CirclesOffHQ) - Long-form interviews with professional bettors and betting industry figures.
- [Only the Overs Research Library](https://onlytheovers.com/guides) - Football research guides on daily fantasy lineups, projections, ownership and weather.
- [Plus EV Analytics](https://plusevanalytics.wordpress.com/) - Blog applying statistical and actuarial methods to gambling propositions.
- [Precix Blog](https://precix.fr/blog/) - French-language articles with worked examples on sample size, bookmaker margin and closing line value.

## Prediction Market APIs

- [Can I Bet In?](https://canibetin.com/) - Public JSON feed comparing event prices across Kalshi, Polymarket and PredictIt.
- [Dissonance.fi API](https://dissonance.fi/docs) - REST and WebSocket feed that matches the same event across Kalshi, Polymarket and other prediction markets, sports included, and reports price gaps after fees and depth. Paid, with a free Telegram alert feed.
- [Kalshi API](https://docs.kalshi.com/) - REST and WebSocket documentation for the regulated US event exchange.
- [Manifold API](https://docs.manifold.markets/) - API for the play-money prediction market.
- [MatchWire](https://matchwire.win/) - REST, SSE and MCP service that maps the same sports game to market IDs on Kalshi, Polymarket, Predict.fun and SX Bet, without prices. Paid, with a 14-day Starter trial; self-serve plans are for personal use.
- [Metaculus API](https://www.metaculus.com/api/) - API for the forecasting platform's questions and community predictions.
- [Polymarket Docs](https://docs.polymarket.com/) - Developer documentation for Polymarket's CLOB and market data APIs.
- [PredictIt](https://www.predictit.org/) - Political prediction market with a public market data endpoint.
- [py-clob-client](https://github.com/Polymarket/py-clob-client) - Official Python client for the Polymarket CLOB.

## MCP Servers and AI Agent Tools

- [Front of Goal](https://frontofgoal.com/) - Soccer prediction market odds from Polymarket, exposed through a remote MCP server.
- [kashrock-mcp](https://github.com/kashrockapi/kashrock-mcp) - MCP server for KashRock esports matches, odds and player props.
- [MCP Registry](https://registry.modelcontextprotocol.io/) - Official Model Context Protocol registry; search it for sports and odds servers.
- [Odds API MCP Server](https://github.com/odds-api/odds-api/tree/main/mcp-server) - Open-source MCP server for events, bookmaker prices and line movement from Odds API.
- [odds-api-mcp-server](https://github.com/odds-api-io/odds-api-mcp-server) - MCP server for the Odds-API.io odds feed.
- [OddsSocket MCP](https://oddssocket.com/docs/mcp/) - Remote read-only MCP server for OddsSocket bookmaker lists, events and odds.
- [parlay-api-mcp](https://github.com/JacobiusMakes/parlay-api-mcp) - MCP server for ParlayAPI with live odds, props, arbitrage, and EV tools.
- [parlayapi-agent-tools](https://github.com/JacobiusMakes/parlayapi-agent-tools) - ParlayAPI odds tools packaged for LangChain, LlamaIndex, raw OpenAI or Anthropic function calling, and a Dify plugin.
- [parlayapi-betting-agent-starter](https://github.com/JacobiusMakes/parlayapi-betting-agent-starter) - Python starter for comparing no-vig probabilities across books and testing your own model. The first run checks fictional prices offline. [Create a repository from the template](https://github.com/JacobiusMakes/parlayapi-betting-agent-starter/generate) or open the linked Colab notebook. Choose demo mode for one anonymous sample.
- [PinnFeed MCP](https://pinnfeed.io/docs/mcp) - Hosted MCP server for Pinnacle odds, price changes and closing lines.
- [PinnRadar MCP](https://pinnradar.com/mcp) - Hosted MCP server for Pinnacle odds, line moves and price drops.
- [Pinnwire](https://pinnwire.com/) - Pinnacle odds, price drops, and no-vig fair prices over MCP.
- [PulseMCP](https://www.pulsemcp.com/) - Community directory of MCP servers, including sports betting ones.
- [SkipOdds](https://skipodds.com/) - De-vigged consensus win probabilities over a keyless remote MCP server.
- [SportsDataHQ MCP servers](https://sportsdatahq.com/#integrations) - MCP connections for querying sports statistics, play-by-play and odds.
- [TrackQuant MCP](https://pacequant.com/api) - Hosted read-only Streamable HTTP MCP server (`https://pacequant.com/api/mcp`) for multi-market horse racing walk-forward OOS benchmarks (keyless), published racecards, zero-margin fair odds, and racecourse barrier bias across AU, JP, and FR.
- [VoxOdds](https://voxodds.com/) - Prediction market odds and EV checks over MCP.

## Communities

[Follow sports data tools in a feed reader](https://jacobiusmakes.github.io/parlayapi-notebooks/sports-data-reading-desk/). Import NBA client releases, R Weekly, the ParlayAPI changelog and Field Notes together or choose individual feeds.

- [Covers Forum](https://www.covers.com/forum) - One of the largest mainstream sports betting forums.
- [r/algobetting](https://www.reddit.com/r/algobetting/) - Reddit home of quantitative and algorithmic betting; model builds, data sources, and API talk.
- [r/arbitragebetting](https://www.reddit.com/r/arbitragebetting/) - Arbitrage and low-risk betting strategy discussion.
- [r/CFBAnalysis](https://www.reddit.com/r/CFBAnalysis/) - College football data and modeling community.
- [r/PredictionMarkets](https://www.reddit.com/r/PredictionMarkets/) - Cross-platform prediction market discussion.
- [r/sportsanalytics](https://www.reddit.com/r/sportsanalytics/) - Projects and careers in sports analytics.
- [r/sportsbook](https://www.reddit.com/r/sportsbook/) - The largest sports betting subreddit.
- [SBR Forum](https://www.sportsbookreview.com/forum/) - Long-running betting forum, active since the late 1990s.
- [The Hive Index](https://thehiveindex.com/topics/sports-betting/) - Directory of sports betting communities, including Discord servers.
- [Unabated](https://unabated.com/) - Education-first betting community from professional bettors, with articles, a podcast, and Discord.

## Responsible Gambling

Most bettors lose money over time, and data or models do not change the house edge for the vast majority of people. If betting stops being fun, these organizations help, free and confidentially.

- [GambleAware](https://www.gambleaware.org/) - UK advice, self-help tools, and treatment referrals.
- [Gamblers Anonymous](https://gamblersanonymous.org/) - Twelve-step fellowship with meetings worldwide.
- [GamCare](https://www.gamcare.org.uk/) - UK charity operating the National Gambling Helpline.
- [Gambling Therapy](https://www.gamblingtherapy.org/) - Free international online support service.
- [GAMSTOP](https://www.gamstop.co.uk/) - Free UK self-exclusion scheme covering all licensed online operators.
- [National Council on Problem Gambling](https://www.ncpgambling.org/) - US organization behind the 1-800-MY-RESET helpline, chat, and treatment directory.
- [r/problemgambling](https://www.reddit.com/r/problemgambling/) - Peer support community for quitting gambling.
- [Responsible Gambling Council](https://responsiblegambling.org/) - Canadian nonprofit focused on preventing gambling harm.

## Disclosure

This list is maintained by [JacobiusMakes](https://github.com/JacobiusMakes), the founder of ParlayAPI, which appears in the Odds and Line APIs section above. To keep the list fair: ParlayAPI and its open-source repos are described in the same neutral one-line style as everyone else, competitors are included on equal footing with links to their own sites, and every entry is held to the same liveness check. Corrections and additions, including to competitor entries, are welcome; see [contributing.md](contributing.md).
