"use strict";

(() => {
  const root = document.querySelector("#vendor-trial");
  if (!root) return;
  const byId = id => root.querySelector("#" + id);
  const cases = {
    laliga: {
      "lang": "es",
      "title": "LaLiga · 1X2",
      "brief": "Un 1–1 al final del partido da la X. En empate no válido se devuelve la apuesta. Acordad por privado el mismo partido y la misma casa.",
      "questions": [
        "¿Puedes identificar el partido de LaLiga, el inicio en UTC y la casa de apuestas?",
        "¿Es el mercado 1X2 previo al partido, para los 90 minutos más el añadido?",
        "¿Puedes mostrar juntas las cuotas decimales de local, empate y visitante de esa casa en una sola captura?",
        "¿Puedes distinguir la hora de actualización de la casa de la hora de recepción e indicar ambas zonas horarias?"
      ],
      "options": [
        "Sí, con muestra",
        "No",
        "Sin confirmar"
      ],
      "prompt": "Elige una opción",
      "lesson": "Comprueba qué fuentes coinciden en LaLiga y calcula el coste de las consultas.",
      "href": "https://parlay-api.com/tools/la-liga-api?utm_source=github&utm_medium=directory&utm_campaign=trial_laliga_proof"
    },
    ligue1: {
      "lang": "fr",
      "title": "Ligue 1 · 1N2",
      "brief": "À 1–1 au coup de sifflet final, le N est gagnant. Avec l’option « remboursé si nul », la mise est rendue. Convenez en privé du match et de l’opérateur.",
      "questions": [
        "Pouvez-vous identifier le match de Ligue 1, l’heure du coup d’envoi en UTC et l’opérateur ?",
        "S’agit-il du marché 1N2 avant le match, pour les 90 minutes et le temps additionnel ?",
        "Pouvez-vous montrer les trois cotes décimales du même opérateur au même instant (domicile, nul et extérieur) ?",
        "Pouvez-vous distinguer l’heure de mise à jour chez l’opérateur de celle de réception et préciser les deux fuseaux horaires ?"
      ],
      "options": [
        "Oui, avec exemple",
        "Non",
        "À confirmer"
      ],
      "prompt": "Choisir une réponse",
      "lesson": "Vérifiez les sources communes en Ligue 1 et estimez le coût des requêtes.",
      "href": "https://parlay-api.com/tools/ligue-1-api?utm_source=github&utm_medium=directory&utm_campaign=trial_ligue1_proof"
    },
    brasileirao: {
      "lang": "pt-BR",
      "title": "Brasileirão Série A · 1X2",
      "brief": "Se terminar em 1 a 1, o X ganha. No mercado “empate anula aposta”, o valor apostado é devolvido. Combinem em particular qual jogo e qual casa usar.",
      "questions": [
        "Você consegue identificar a partida do Brasileirão Série A, o horário de início em UTC e a casa de apostas?",
        "É o mercado 1X2 pré-jogo para os 90 minutos mais os acréscimos?",
        "Consegue mostrar as três odds decimais da mesma casa na mesma captura (mandante, empate e visitante)?",
        "Consegue separar o horário de atualização da casa do horário de recebimento e indicar o fuso de cada um?"
      ],
      "options": [
        "Sim, com exemplo",
        "Não",
        "A confirmar"
      ],
      "prompt": "Escolha uma resposta",
      "lesson": "Mude a odd do empate e confira o custo mensal das consultas de futebol.",
      "href": "https://parlay-api.com/tools/odds-futebol-1x2?utm_source=github&utm_medium=directory&utm_campaign=trial_brasileirao_proof"
    },
    lnh: {
      "lang": "fr-CA",
      "title": "LNH · Québec · Vainqueur du match",
      "brief": "À égalité après 60 minutes, il reste deux issues si la prolongation et les tirs de barrage comptent. Choisissez en privé un match de saison régulière et un opérateur.",
      "questions": [
        "Pouvez-vous identifier le match de la LNH, l’heure de début en UTC et l’opérateur ?",
        "Pouvez-vous confirmer que les cotes correspondent à l’offre au Québec plutôt qu’à une offre canadienne sans province précisée ?",
        "Pouvez-vous montrer ensemble les deux cotes américaines avant le match, prolongation et tirs de barrage compris ?",
        "Pouvez-vous distinguer l’heure de mise à jour chez l’opérateur de celle de réception et préciser les deux fuseaux horaires ?"
      ],
      "options": [
        "Oui, avec exemple",
        "Non",
        "À confirmer"
      ],
      "prompt": "Choisir une réponse",
      "lesson": "Comparez deux cotes de la LNH et estimez le coût des requêtes. Cet exemple ne confirme pas la disponibilité au Québec.",
      "href": "https://parlay-api.com/tools/cotes-lnh?utm_source=github&utm_medium=directory&utm_campaign=trial_lnh_proof"
    },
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
  function answers(item) {
    if (!item.options) return choices;
    const [y, n, u] = item.options;
    return {y, n, u};
  }
  const casePicker = byId("case-id");
  const url = new URL(location.href);
  url.hash = ""; url.search = "";
  const link = fragment => url.href + "#" + fragment;
  for (const [id, item] of Object.entries(cases)) {
    const option = new Option(item.title, id);
    option.lang = item.lang || "en";
    casePicker.add(option);
  }
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function table(item, selections) {
    const {questions} = item;
    const node = document.createElement("table");
    const header = node.createTHead().insertRow();
    const columns = selections.length === 1 ? ["Evidence requested", "Supplier reply"] : ["Evidence requested", "Supplier A", "Supplier B"];
    for (const name of columns) {
      const cell = element("th", name); cell.scope = "col"; header.append(cell);
    }
    const body = node.createTBody();
    questions.forEach((question, i) => {
      const row = body.insertRow();
      const title = element("th", question); title.lang = item.lang || "en"; title.scope = "row"; row.append(title);
      for (const values of selections) {
        const cell = row.insertCell();
        cell.lang = item.lang || "en";
        cell.textContent = answers(item)[values[i]];
      }
    });
    return node;
  }
  function parseReply(value) {
    const candidate = new URL(value.trim());
    if (candidate.origin !== url.origin || candidate.pathname !== url.pathname || candidate.search || candidate.username || candidate.password) return null;
    const bits = /^#reply\/([a-z0-9]+)\/([ynu]{4})$/.exec(candidate.hash);
    return bits && Object.hasOwn(cases, bits[1]) ? {id: bits[1], values: bits[2]} : null;
  }
  function showLesson(item) {
    if (!byId("lesson")) return;
    byId("lesson-link").lang = item.lang || "en";
    byId("lesson").hidden = !item.href;
    const lesson = byId("lesson-link");
    lesson.removeAttribute("href");
    lesson.textContent = item.lesson || "";
    if (item.href) lesson.href = item.href;
  }
  function clearComparison() {
    showLesson(cases[casePicker.value]);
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
    showLesson(cases[a.id]);
    byId("compare-status").textContent = cases[a.id].title + " · supplier-reported answers";
    byId("comparison").append(table(cases[a.id], [a.values, b.values]));
  }
  function render() {
    ++copyAttempt;
    byId("copy-status").textContent = "";
    let id = "nba", answer = null;
    const ask = /^#ask\/([a-z0-9]+)$/.exec(location.hash);
    const knownAsk = ask && Object.hasOwn(cases, ask[1]);
    if (knownAsk) id = ask[1];
    else if (location.hash.startsWith("#reply/")) {
      answer = parseReply(location.href);
      if (answer) id = answer.id;
    }
    const invalid = /^#(?:ask|reply)\b/.test(location.hash) && !knownAsk && !answer;
    byId("trial-error").textContent = invalid ? "This trial link is incomplete. Choose a market to make a new request." : "";
    casePicker.value = id;
    const item = cases[id];
    for (const name of ["case-heading", "case-brief", "questions"]) {
      byId(name).lang = item.lang || "en";
    }
    byId("case-heading").textContent = cases[id].title;
    byId("case-brief").textContent = cases[id].brief;
    byId("ask-url").value = link("ask/" + id);
    byId("returned").hidden = !answer;
    byId("supplier-answer").hidden = Boolean(answer);
    byId("reply-summary").replaceChildren();
    if (answer) byId("reply-summary").append(table(cases[id], [answer.values]));
    const fields = [];
    byId("questions").replaceChildren();
    byId("reply-url").value = "";
    byId("copy-reply").disabled = true;
    cases[id].questions.forEach((question, i) => {
      const select = document.createElement("select"); select.id = "answer-" + i;
      const label = element("label", question); label.htmlFor = select.id;
      select.add(new Option(item.prompt || "Choose an answer", ""));
      for (const [code, name] of Object.entries(answers(item))) select.add(new Option(name, code));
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
