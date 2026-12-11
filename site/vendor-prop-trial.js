"use strict";

(() => {
  const root = document.querySelector("#vendor-trial");
  if (!root) return;
  const byId = id => root.querySelector("#" + id);
  const cases = {
    nba: {
      title: "NBA player points",
      brief: "One pregame, full-game player-points offer. Agree privately on the same game, player, sportsbook, side and threshold.",
      questions: [
        "Identify the game, player, sportsbook and full-game period.",
        "Return the exact threshold, Over or Under, quoted price and odds format from that offer.",
        "Distinguish the quote’s update time from receipt time, with timezones.",
        "Identify the same selection on a second observation and explain a missing selection."
      ]
    },
    nhl: {
      title: "NHL alternate puck line",
      brief: "One alternate puck line at a specified sportsbook in a specified jurisdiction. Agree on the fixture, team and alternate handicap.",
      questions: [
        "Identify the fixture, sportsbook, jurisdiction and period or overtime rule.",
        "Return the requested team, alternate handicap, price and odds format together.",
        "Distinguish the quote’s update time from receipt time, with timezones.",
        "Distinguish the requested jurisdiction from a national or unspecified book feed."
      ]
    },
    sgp: {
      title: "Two-leg same-game parlay",
      brief: "One bookmaker’s quoted combined price for two named legs in the same game. Agree on the fixture and the two selections before requesting a sample.",
      questions: [
        "Identify the event, sportsbook and both legs, including player, side, period and line when applicable.",
        "Return the bookmaker’s combined offer price and odds format for exactly those legs.",
        "Identify when the combined offer was quoted or received and what that clock measures.",
        "Distinguish an available combined offer from separately priced legs or a rejected combination."
      ]
    }
  };
  const choices = {y: "Can supply", n: "Cannot supply", u: "Unconfirmed"};
  const casePicker = byId("case-id");
  const url = new URL(location.href);
  url.hash = ""; url.search = "";
  const link = fragment => url.href + "#" + fragment;
  for (const [id, item] of Object.entries(cases)) {
    casePicker.add(new Option(item.title, id));
  }
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function table(questions, selections) {
    const node = document.createElement("table");
    const header = node.createTHead().insertRow();
    const columns = selections.length === 1 ? ["Evidence requested", "Supplier reply"] : ["Evidence requested", "Supplier A", "Supplier B"];
    for (const name of columns) {
      const cell = element("th", name); cell.scope = "col"; header.append(cell);
    }
    const body = node.createTBody();
    questions.forEach((question, i) => {
      const row = body.insertRow();
      const title = element("th", question); title.scope = "row"; row.append(title);
      for (const values of selections) row.insertCell().textContent = choices[values[i]];
    });
    return node;
  }
  function parseReply(value) {
    const candidate = new URL(value.trim());
    if (candidate.origin !== url.origin || candidate.pathname !== url.pathname || candidate.search || candidate.username || candidate.password) return null;
    const bits = /^#reply\/(nba|nhl|sgp)\/([ynu]{4})$/.exec(candidate.hash);
    return bits ? {id: bits[1], values: bits[2]} : null;
  }
  function clearComparison() {
    byId("comparison").replaceChildren();
    byId("compare-status").textContent = "";
  }
  function compare() {
    clearComparison();
    let a, b;
    try {
      a = parseReply(byId("supplier-a").value);
      b = parseReply(byId("supplier-b").value);
    } catch { /* A malformed or blank URL cannot supply a reply. */ }
    if (!a || !b || a.id !== b.id) {
      byId("compare-status").textContent = "Use two reply links from this page for the same market test.";
      return;
    }
    byId("compare-status").textContent = cases[a.id].title + " · supplier-reported answers";
    byId("comparison").append(table(cases[a.id].questions, [a.values, b.values]));
  }
  function render() {
    ++copyAttempt;
    byId("copy-status").textContent = "";
    let id = "nba", answer = null;
    const ask = /^#ask\/(nba|nhl|sgp)$/.exec(location.hash);
    if (ask) id = ask[1];
    else if (location.hash.startsWith("#reply/")) {
      answer = parseReply(location.href);
      if (answer) id = answer.id;
    }
    const invalid = /^#(?:ask|reply)\b/.test(location.hash) && !ask && !answer;
    byId("trial-error").textContent = invalid ? "This trial link is incomplete. Choose a market to make a new request." : "";
    casePicker.value = id;
    byId("case-heading").textContent = cases[id].title;
    byId("case-brief").textContent = cases[id].brief;
    byId("ask-url").value = link("ask/" + id);
    byId("returned").hidden = !answer;
    byId("supplier-answer").hidden = Boolean(answer);
    byId("reply-summary").replaceChildren();
    if (answer) byId("reply-summary").append(table(cases[id].questions, [answer.values]));
    const fields = [];
    byId("questions").replaceChildren();
    byId("reply-url").value = "";
    byId("copy-reply").disabled = true;
    cases[id].questions.forEach((question, i) => {
      const select = document.createElement("select"); select.id = "answer-" + i;
      const label = element("label", question); label.htmlFor = select.id;
      select.add(new Option("Choose an answer", ""));
      for (const [code, name] of Object.entries(choices)) select.add(new Option(name, code));
      fields.push(select);
      select.addEventListener("change", () => {
        ++copyAttempt;
        byId("copy-status").textContent = "";
        byId("reply-url").value = fields.every(field => field.value) ? link("reply/" + id + "/" + fields.map(field => field.value).join("")) : "";
        byId("copy-reply").disabled = !byId("reply-url").value;
      });
      byId("questions").append(label, select);
    });
    byId("supplier-a").value = answer ? link("reply/" + id + "/" + answer.values) : "";
    byId("supplier-b").value = "";
    clearComparison();
  }
  let copyAttempt = 0;
  async function copy(field) {
    const input = byId(field), value = input.value;
    const attempt = ++copyAttempt;
    byId("copy-status").textContent = "";
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      if (attempt === copyAttempt) byId("copy-status").textContent = "Link copied.";
    } catch {
      if (attempt !== copyAttempt) return;
      input.focus();
      input.select();
      byId("copy-status").textContent = "Link selected. Use your device’s copy command.";
    }
  }
  byId("copy-ask").addEventListener("click", () => copy("ask-url"));
  byId("copy-reply").addEventListener("click", () => copy("reply-url"));
  casePicker.addEventListener("change", () => { location.hash = "ask/" + casePicker.value; });
  byId("compare-replies").addEventListener("click", compare);
  for (const id of ["supplier-a","supplier-b"]) byId(id).addEventListener("input", clearComparison);
  byId("fictional-replies").addEventListener("click", () => {
    const id = casePicker.value;
    byId("supplier-a").value = link("reply/" + id + "/yyun");
    byId("supplier-b").value = link("reply/" + id + "/yuny");
    compare();
    byId("compare-status").textContent = cases[id].title + " · two fictional replies";
  });
  window.addEventListener("hashchange", render);
  render();
  root.hidden = false;
})();
