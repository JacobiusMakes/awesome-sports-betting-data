"use strict";

async function startCatalogFinder(root) {
  const form = root.querySelector("form");
  const query = form.elements.term;
  const category = form.elements.category;
  const status = root.querySelector('[role="status"]');
  const list = root.querySelector(".catalog-results");
  const tools = root.querySelector(".catalog-tools");
  const download = root.querySelector(".catalog-export");
  const link = download.querySelector("a");
  const fields = ["category", "subcategory", "name", "url", "description"];
  let exportUrl;

  const response = await fetch(root.dataset.catalog);
  if (!response.ok) throw new Error("Catalog unavailable");
  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.length || !rows.every(row =>
    row && fields.every(field => typeof row[field] === "string") && /^https?:\/\//i.test(row.url)
  )) throw new Error("Catalog unreadable");

  const categories = Array.from(new Set(rows.map(row => row.category))).sort();
  for (const value of categories) category.add(new Option(value, value));

  // Mirror the downloadable catalog's treatment of spreadsheet formula markers.
  function csvCell(value) {
    const label = /^[\s]*[=+@-]/u.test(value) ? "'" + value : value;
    return '"' + label.replace(/"/g, '""') + '"';
  }

  function render() {
    const params = new URLSearchParams(location.search);
    const words = (params.get("term") || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const selected = params.get("category") || "";
    const missing = category.querySelector("[data-missing]");
    if (missing) missing.remove();
    if (selected && !categories.includes(selected)) {
      const item = new Option(selected + " (unavailable)", selected);
      item.dataset.missing = "";
      category.add(item);
    }
    query.value = params.get("term") || "";
    category.value = selected;
    list.replaceChildren();
    if (tools) tools.hidden = true;
    if (exportUrl) URL.revokeObjectURL(exportUrl);
    exportUrl = null;
    download.hidden = true;
    link.removeAttribute("href");

    if (!words.length && !selected) {
      status.textContent = rows.length + " resources. Enter a search term or choose a category.";
      return;
    }
    const matches = rows.filter(row => {
      const content = fields.map(field => row[field]).join(" ").toLowerCase();
      return (!selected || row.category === selected) && words.every(word => content.includes(word));
    });
    if (!matches.length) {
      // Keep the maintainer's tools out of rankings and spreadsheet exports.
      if (tools && ["", "Odds and Line APIs", "Open Source Tools and Scanners"].includes(selected)) {
        const terms = words.join(" ");
        const workload = /\b(?:apis?|polling|poll|requests?|calls?)\b/.test(terms);
        const task = /\b(?:costs?|prices?|pricing|budget|credits?|quotas?|limits?|duplicates?|redundant|audit|waste)\b/.test(terms);
        tools.hidden = !(workload && task);
      }
      status.textContent = "No matching resources. Try a shorter term or another category.";
      return;
    }
    const term = query.value.trim();
    const scope = (term ? " for “" + term + "”" : "") + (selected ? " in " + selected : "");
    status.textContent = matches.length + (matches.length === 1 ? " resource" : " resources") + scope + ".";
    for (const row of matches) {
      const item = document.createElement("li");
      const publisher = document.createElement("a");
      publisher.href = row.url;
      publisher.textContent = row.name;
      item.append(publisher, " — " + row.description);
      list.append(item);
    }
    const records = [fields, ...matches.map(row => fields.map(field => row[field]))];
    const csv = records.map(record => record.map(csvCell).join(",")).join("\r\n") + "\r\n";
    exportUrl = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
    link.href = exportUrl;
    download.hidden = false;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const url = new URL(location.href);
    for (const field of [query, category]) {
      const value = field.value.trim();
      if (value) url.searchParams.set(field.name, value);
      else url.searchParams.delete(field.name);
    }
    url.hash = "search-the-directory";
    if (url.href !== location.href) history.pushState(null, "", url);
    render();
  });
  window.addEventListener("popstate", render);
  render();
  form.hidden = false;
}

const catalogFinder = document.getElementById("catalog-finder");
if (catalogFinder) {
  startCatalogFinder(catalogFinder).catch(() => {
    catalogFinder.querySelector('[role="status"]').textContent =
      "The search index could not load. Use the directory link or the downloads above.";
  });
}
