// Honest Friday — a Black Friday deal finder that shows its working.
// Hash routes:
//   #/            the finder (search + filters, state kept in the hash
//                 query so a filtered view can be screenshotted/shared)
//   #/deal/<id>   one deal in full
//   #/method      how the deals were checked
// The deals live in data.js; the site makes no network requests.
// window.__shotReady flips true once a page is on screen.

import { deals } from "./data.js";
import { cards, dealPage, finder, method, missing } from "./views.js";

const app = document.getElementById("app");

function parseFinder(hash) {
  const q = new URLSearchParams(hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "");
  return {
    q: q.get("q") || "",
    category: q.get("cat") || "",
    store: q.get("store") || "",
    minOff: q.get("off") || "",
    verdict: q.get("v") || "",
    sort: q.get("sort") || "off",
  };
}

function wireFilters(f) {
  const form = document.getElementById("filters");
  if (!form) return;
  const read = () => ({
    q: document.getElementById("f-q").value,
    category: document.getElementById("f-category").value,
    store: document.getElementById("f-store").value,
    minOff: document.getElementById("f-off").value,
    verdict: document.getElementById("f-verdict").value,
    sort: document.getElementById("f-sort").value,
  });
  const apply = () => {
    const next = read();
    document.getElementById("results").innerHTML = cards(deals, next);
    wireClear(next);
  };
  form.addEventListener("input", apply);
  form.addEventListener("change", apply);
  form.addEventListener("submit", (e) => e.preventDefault());
  wireClear(f);
}

function wireClear() {
  const btn = document.getElementById("clear");
  if (btn) btn.addEventListener("click", () => render());
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Honest Friday`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else if (hash.startsWith("#/method")) {
    document.title = "How the deals were checked | Honest Friday";
    app.innerHTML = method();
  } else {
    const f = parseFinder(hash);
    document.title = "Honest Friday — Black Friday deals, checked";
    app.innerHTML = finder(deals, f);
    wireFilters(f);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
