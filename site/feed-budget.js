/* Estimate cost per 1,000 usable checks. Compare exact fractions before rounding. */
(() => {
  'use strict';
  const section = document.getElementById('feed-trial-cost');
  if (!section || !section.attachShadow || section.shadowRoot || typeof BigInt !== 'function') return;
  const root = section.attachShadow({mode:'open'});
  // Only fixed markup is inserted here. User inputs are read as numbers, never as HTML.
  root.innerHTML = `<style>
* {box-sizing:border-box} :host {display:block} :host([hidden]) {display:none}
#feed-budget {color:#112d33;background:#f4f8f7;color-scheme:light;border:1px solid #bcd0ce;border-radius:14px;padding:clamp(12px,3vw,24px);font-size:16px;margin:18px 0 14px;font-variant-numeric:tabular-nums;line-height:1.45}
#feed-budget [hidden]{display:none}
#feed-budget h4{font-weight:700;color:#112d33;font-size:1.25em;margin:0 0 .4em;padding:0;border:none}
#feed-budget p{margin:0 0 14px;color:#254449}
#feed-budget .fb-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#feed-budget .fb-panel{padding:14px;background:white;border:1px solid #c6d5d3;border-radius:10px;min-width:0}
#feed-budget .fb-name{color:#245c72;font-size:.86em;font-weight:750;letter-spacing:.08em}
#feed-budget .fb-panel:nth-child(2) .fb-name{color:#8f462a}
#feed-budget label{display:block;width:auto;font-size:.9em;font-weight:600;margin:0 0 .85em;line-height:1.4}
#feed-budget input{appearance:none;box-sizing:border-box;width:100%;max-width:none;height:44px;margin:5px 0 0;background:#fff;color:#133135;border-radius:6px;font:inherit;font-size:16px;font-weight:500;border:1px solid #789693;padding:7px 9px}
#feed-budget [aria-invalid="true"]{border:2px solid #ab342e}
#feed-budget button{border:1px solid #376462;border-radius:28px;background:#fff;color:#104e4d;padding:9px 16px;font-size:15px;min-height:44px;font-weight:650;cursor:pointer}
#feed-budget button:hover{background:#e3f0ed}
#feed-budget :focus-visible{outline:3px solid #0764b4;outline-offset:3px}
#feed-budget .fb-amount{display:block;font-weight:750;overflow-wrap:anywhere;letter-spacing:-.04em;font-size:clamp(21px,3vw,30px);line-height:1.3;padding-top:6px;border-top:1px solid #d6e2e0}
#feed-budget small{display:block;color:#314f53;font-size:.86em;margin-top:4px}
#feed-budget #fb-verdict{padding:15px;border-radius:9px;background:#103f41;color:#f2fffb;margin:14px 0}
#feed-budget #fb-verdict strong{font-weight:700;color:#bff68e;font-size:1.08em}
#feed-budget #fb-detail{display:block;margin-top:6px}
#feed-budget a {color:#094e56;font-weight:650;text-decoration:underline;text-underline-offset:3px}
#feed-budget .fb-next {border-top:1px solid #bcd0ce;margin:14px 0 0;padding-top:11px;font-size:15px}
#fb-nba{margin-top:16px;background:#fff;border:1px solid #bcd0ce;border-radius:10px;padding:14px;overflow-wrap:anywhere}
#fb-nba summary{cursor:pointer;color:#094e56;font-weight:700}
#fb-nba p{margin:10px 0}
#fb-nba label{display:block;min-height:0;margin:12px 0}
#fb-nba select{display:block;width:100%;min-height:44px;font:inherit;font-weight:500;background:#fff;color:#133135;border:1px solid #789693;border-radius:6px;padding:6px;margin-top:5px}
#fb-nba #fb-summary{margin-top:16px;background:#ebf5f2;border-left:4px solid #287264;border-radius:5px;padding:12px}
#fb-nba #fb-bill{display:block;color:#245c72;font-weight:700;margin-bottom:5px}
#fb-nba #fb-quote{display:block;font-weight:600}
#fb-nba a#fb-account{display:inline-block;background:#094e56;color:white;text-decoration:none;border-radius:7px;padding:11px 16px;margin:10px 0}
#fb-nba a#fb-account:hover{text-decoration:underline}
#fb-nba a#fb-account[hidden]{display:none}
@media(max-width:620px){
  #feed-budget .fb-pair{gap:8px}#feed-budget .fb-panel{padding:9px}
  #feed-budget label{display:flex;flex-direction:column;justify-content:flex-end;min-height:82px;font-size:14px;margin-bottom:6px}
  #feed-budget input{min-width:0;padding:5px 6px}#feed-budget .fb-name{font-size:.75em}
}
@media(max-width:359px){
  #feed-budget .fb-pair{grid-template-columns:1fr}#feed-budget label{min-height:0}
}
</style>
<div id="feed-budget" role="group" aria-label="Compare two odds API plans" hidden>
<h4>Which odds feed costs less per usable result?</h4>
<p>Try the fictional trial or use your own. Both feeds face the same checks. Count a pass only if every required price arrives on time. Include overages in the monthly fee.</p>
<div class="fb-pair">
<label>Checks per month<input id="fb-month" inputmode="numeric" value="10800" autocomplete="off"></label>
<label>Checks in trial<input id="fb-trial" inputmode="numeric" value="100" autocomplete="off"></label>
</div>
<div class="fb-pair">
<div class="fb-panel">
<div class="fb-name">FEED A</div>
<label>Monthly fee A ($)<input id="fb-cost-a" inputmode="decimal" value="20" autocomplete="off"></label>
<label>Passes for A<input id="fb-hit-a" inputmode="numeric" value="50" autocomplete="off"></label>
<div id="fb-a" hidden><span class="fb-amount" id="fb-amount-a"></span><small id="fb-count-a"></small></div>
</div>
<div class="fb-panel">
<div class="fb-name">FEED B</div>
<label>Monthly fee B ($)<input id="fb-cost-b" inputmode="decimal" value="30" autocomplete="off"></label>
<label>Passes for B<input id="fb-hit-b" inputmode="numeric" value="90" autocomplete="off"></label>
<div id="fb-b" hidden><span class="fb-amount" id="fb-amount-b"></span><small id="fb-count-b"></small></div>
</div>
</div>
<div role="status" aria-live="polite" aria-atomic="true" id="fb-verdict"><strong id="fb-head"></strong><span id="fb-detail"></span></div>
<button id="fb-reset" type="button">Restore example</button>
<small>Amounts stay in this tab. All fees are in US dollars.</small>
<details id="fb-nba">
<summary>Price NBA odds or player props on ParlayAPI</summary>
<label>What do you request?
<select id="fb-route">
<option value="odds">Game odds</option>
<option value="props">Player props by league</option>
</select>
</label>
<div id="fb-odds">
<p>Use the monthly check count above for one US NBA odds request per check. For example, checking once a minute for six hours on 30 days takes 10,800 requests.</p>
<label>Markets per request
<select id="fb-markets">
<option value="1">Moneyline</option>
<option value="2">Moneyline + spreads</option>
<option value="3">Moneyline + spreads + totals</option>
</select>
</label>
<small>Budget one credit per market per check. This assumes one region, no retries and no other account usage. Empty boards can cost less.</small>
</div>
<div id="fb-props" hidden>
<p>Count each successful NBA props page, including empty pages. Each costs 3 credits. This example assumes no other usage.</p>
<div class="fb-pair">
<label>Pages every check<input id="fb-pages" inputmode="numeric" value="4" autocomplete="off"></label>
<label>Extra pages all month<input id="fb-extra" inputmode="numeric" value="0" autocomplete="off"></label>
</div>
<p>Try six game nights, two hours each, every 30 seconds. Four pages per check, plus a fifth on 906 checks. Then change 906 to 907.</p>
<button type="button" id="fb-example">Load the 1,440-check example</button>
</div>
<div role="status" id="fb-summary" aria-atomic="true"><span id="fb-bill"></span><span id="fb-quote"></span></div>
<a id="fb-account" hidden></a>
<small>Already have an account? <a href="https://parlay-api.com/upgrade" rel="noreferrer">Review upgrade options</a>.</small>
<p>To compare, enter the fee above for one feed and supply your own pass count. The example pass rates are fictional.</p>
<small>The directory maintainer runs ParlayAPI. <a id="fb-sample" href="https://parlay-api.com/try">Check a sample</a> and confirm <a href="https://parlay-api.com/pricing">plans and usage rights</a>. Rates checked December 29, 2026.</small>
</details>
<p class="fb-next">Need a monthly fee? <a href="https://jacobiusmakes.github.io/parlayapi-collections/odds-api-cost/">Price a polling schedule</a> or <a href="https://jacobiusmakes.github.io/parlayapi-collections/archive-check/">check a backtest window</a>. Both tools are from ParlayAPI, which the directory maintainer runs.</p>
</div>`;
  const by = id => root.getElementById('fb-' + id);
  const panel = root.getElementById('feed-budget');
  const inputs = Array.from(panel.querySelectorAll('input'));
  const format = value => value.toLocaleString('en-US');
  const tell = (label, text) => {
    by('head').textContent = label;
    by('detail').textContent = text;
  };
  function dollars(cents, denominator) {
    if (cents > 0n && cents < denominator) return 'Under $0.01';
    const amount = (cents + denominator / 2n) / denominator;
    return '$' + format(amount / 100n) + '.' + String(amount % 100n).padStart(2, '0');
  }
  // Keep the optional quote independent of both suppliers' trial results.
  const markets = by('markets');
  const tiers = [
    ['Free', 1000n, 0], ['Starter', 20000n, 5], ['Pro', 100000n, 20],
    ['Business', 1000000n, 40], ['Enterprise', 5000000n, 100], ['Scale', 50000000n, 200]
  ];
  const route = by('route');
  const entry = location.hash;
  const fromTrial = entry === '#nba-props-sql';
  const fromDirectory = entry === '#nba-props-schedule';
  if (fromTrial || fromDirectory) {
    route.value = 'props';
    by('month').value = '1440';
    by('nba').open = true;
    // Bring the estimate next to the schedule without moving the comparison inputs into it.
    by('month').closest('.fb-pair').after(by('nba'));
  }
  function quoteNBA(month, read) {
    const props = route.value === 'props';
    by('odds').hidden = props;
    by('props').hidden = !props;
    by('sample').href = 'https://parlay-api.com/' + (props ? 'player-props-api' : 'try');
    by('sample').textContent = props ? 'Check props coverage' : 'Check a sample';
    const link = by('account');
    link.hidden = true;
    link.removeAttribute('href');
    link.textContent = '';
    by('bill').textContent = '';
    if (month === null) {
      by('quote').textContent = 'Enter a valid whole number of monthly checks above.';
      return;
    }
    let credits, expression;
    if (props) {
      const pages = read('pages', false, 1n, 1000000000n);
      const extra = read('extra', false, 0n, 1000000000n);
      if (pages === null || extra === null) {
        by('quote').textContent = 'Use whole numbers up to 1,000,000,000 without commas. Enter at least one page per check and zero or more extra pages.';
        return;
      }
      const requests = month * pages + extra;
      credits = requests * 3n;
      expression = '(' + format(month) + ' × ' + format(pages) + ' + ' + format(extra) + ') × 3';
    } else {
      const count = BigInt(markets.value);
      credits = month * count;
      expression = format(month) + ' × ' + count;
    }
    by('bill').textContent = expression + ' = ' + format(credits) + (credits === 1n ? ' credit' : ' credits');
    const tier = tiers.find(([, cap]) => credits <= cap);
    if (!tier) {
      by('quote').textContent = 'This exceeds the listed plans. Check custom capacity before buying.';
      return;
    }
    const [name, cap, fee] = tier;
    const remaining = cap - credits;
    const room = remaining / 3n;
    const capacity = room === 0n ? ' One more page would exceed this plan.' :
      ' Room for ' + format(room) + (room === 1n ? ' more page.' : ' more pages.');
    by('quote').textContent = (fee ? name + ' at $' + fee + '/month' : name) +
      ' covers this budget with ' + format(remaining) + (remaining === 1n ? ' credit' : ' credits') + ' left.' +
      (props ? capacity : '');
    const url = new URL('https://parlay-api.com/signup');
    if (fee) {
      url.searchParams.set('tier', name.toLowerCase());
      url.searchParams.set('billing_interval', 'month');
    }
    url.searchParams.set('utm_source', 'github_pages');
    url.searchParams.set('utm_medium', 'directory');
    const campaign = fromTrial ? 'dir_props_sql' : fromDirectory ? 'dir_props_schedule' : 'dir_props_compare';
    url.searchParams.set('utm_campaign', props ? campaign : 'nba_feed_trial');
    url.searchParams.set('utm_content', name.toLowerCase());
    link.href = url.href;
    link.textContent = fee ? 'Choose ' + name + ' monthly' : 'Start with Free';
    link.hidden = false;
  }
  function update() {
    for (const side of ['a', 'b']) {
      by(side).hidden = true;
      by('amount-' + side).textContent = '';
      by('count-' + side).textContent = '';
    }
    for (const el of inputs) el.removeAttribute('aria-invalid');
    function read(id, fee, min, max) {
      const el = by(id);
      const raw = el.value.trim();
      const valid = fee ? /^\d+(?:\.\d{1,2})?$/.test(raw) : /^\d+$/.test(raw);
      if (valid && raw.length <= 14) {
        const [whole, fraction = ''] = raw.split('.');
        const value = fee ? BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')) : BigInt(whole);
        if (value >= min && value <= max) return value;
      }
      el.setAttribute('aria-invalid', 'true');
      return null;
    }
    const month = read('month', false, 1n, 1000000000n);
    quoteNBA(month, read);
    const trial = read('trial', false, 1n, 1000000000n);
    if (month === null || trial === null) {
      return tell('Check the schedule.', 'Use whole numbers from 1 to 1,000,000,000 without commas.');
    }
    const a = read('cost-a', true, 0n, 100000000n);
    const b = read('cost-b', true, 0n, 100000000n);
    const ha = read('hit-a', false, 0n, trial);
    const hb = read('hit-b', false, 0n, trial);
    if (a === null || b === null) {
      return tell('Check the monthly costs.', 'Enter 0 to 1000000 in dollars with up to two decimal places. Leave out commas and currency signs.');
    }
    if (ha === null || hb === null) {
      return tell('Check the pass counts.', 'Enter a whole number from 0 to ' + format(trial) + ' for each feed.');
    }
    function display(side, hits, fee) {
      by('amount-' + side).textContent = hits ? dollars(fee * 1000n * trial, hits * month) : 'Undefined';
      by('count-' + side).textContent = hits ? 'per 1,000 projected passes' : 'No trial checks passed';
      by(side).hidden = false;
    }
    display('a', ha, a);
    display('b', hb, b);
    if (!ha || !hb) return tell('No cost comparison yet.', 'A feed with zero passes has no measurable cost per usable check. Verify coverage and filters before comparing prices.');
    const gap = a * hb - b * ha;
    if (!gap) return tell('The unit costs tie.', 'Compare missed games, source timestamps and display rights before choosing.');
    const cheaper = gap < 0n ? 'A' : 'B';
    const other = cheaper === 'A' ? 'B' : 'A';
    const fee = cheaper === 'A' ? a : b;
    const product = cheaper === 'A' ? b * ha : a * hb;
    const threshold = fee ? (product + fee - 1n) / fee : null;
    const same = by('amount-a').textContent === by('amount-b').textContent;
    const detail = threshold === null || threshold > trial
      ? 'Even passing every check would leave ' + other + ' more expensive per usable result at these prices.'
      : 'At its current fee, ' + other + ' needs at least ' + format(threshold) + ' of ' + format(trial) + ' passes to match or beat ' + cheaper + ' on unit cost.';
    tell('Feed ' + cheaper + ' costs less per usable result.', (same ? 'The displayed amounts round together. ' : '') + detail);
  }
  by('example').addEventListener('click', () => {
    by('month').value = '1440';
    by('pages').value = '4';
    by('extra').value = '906';
    update();
  });
  route.addEventListener('change', update);
  markets.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  for (const input of inputs) input.addEventListener('input', update);
  by('reset').addEventListener('click', () => {
    markets.selectedIndex = 0;
    route.value = 'odds';
    for (const input of inputs) input.value = input.defaultValue;
    update();
  });
  update();
  panel.hidden = false;
})();
