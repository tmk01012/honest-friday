// HTML for each page of Honest Friday, built from the deal data in
// data.js. Every value is escaped before it goes into the page.
//
//   #/            the finder: search + category / store / discount
//                 filters + a sort control over deal cards
//   #/deal/<id>   one deal in full, with its verdict and evidence
//   #/method      how the deals were checked and what the signals mean

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export const VERDICTS = {
  real: { label: "Really a deal", cls: "v-real" },
  strong: { label: "Strong price", cls: "v-strong" },
  decent: { label: "Decent — often discounted", cls: "v-decent" },
  routine: { label: "Routine sale", cls: "v-routine" },
};

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}
export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function filterDeals(deals, f) {
  const q = (f.q || "").trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.minOff && percentOff(d) < Number(f.minOff)) return false;
    if (f.verdict && d.verdict !== f.verdict) return false;
    return true;
  });
  const sort = f.sort || "off";
  out = [...out].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "saved") return saved(b) - saved(a);
    return percentOff(b) - percentOff(a) || saved(b) - saved(a);
  });
  return out;
}

export function card(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="badge ${v.cls}">${v.label}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off · save ${usd(saved(d))}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="card-foot"><a class="buy" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} →</a>
  <span class="checked">Checked ${day(d.checked)}</span></p>
</article>`;
}

export function cards(deals, f) {
  const shown = filterDeals(deals, f);
  if (shown.length === 0)
    return `<p class="empty">No deal matches those filters. <button type="button" id="clear">Clear all filters</button></p>`;
  return `<p class="count" role="status">${shown.length} of ${deals.length} deals shown</p><div class="grid">${shown.map(card).join("")}</div>`;
}

export function finder(deals, f) {
  const catOpts = [`<option value="">All categories</option>`, ...categories(deals).map((c) => `<option ${f.category === c ? "selected" : ""}>${escape(c)}</option>`)].join("");
  const storeOpts = [`<option value="">All stores</option>`, ...stores(deals).map((s) => `<option ${f.store === s ? "selected" : ""}>${escape(s)}</option>`)].join("");
  const realCount = deals.filter((d) => d.verdict === "real").length;
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  return `<section class="hero">
  <h1>Black Friday deals, checked — not just collected.</h1>
  <p class="lede">Every deal on this page was found and price-checked by hand today,
  <strong>Friday 27 November 2026</strong>, at the store named on it. Each card shows the sale
  price, the usual price, when it was checked, where the price was read — and an honest
  signal for whether it is <em>really</em> a deal.</p>
  <p class="stats"><span><strong>${deals.length}</strong> deals checked today</span>
  <span><strong>${stores(deals).length}</strong> stores</span>
  <span><strong>${realCount}</strong> rated “Really a deal”</span>
  <span>Biggest cut: <strong>${percentOff(best)}% off</strong> — ${escape(best.title)} at ${escape(best.store)}</span></p>
</section>
<form class="filters" id="filters">
  <label>Search <input type="search" id="f-q" placeholder="Search deals…" value="${escape(f.q || "")}"></label>
  <label>Category <select id="f-category">${catOpts}</select></label>
  <label>Store <select id="f-store">${storeOpts}</select></label>
  <label>Discount <select id="f-off">
    <option value="">Any discount</option>
    <option value="30" ${f.minOff === "30" ? "selected" : ""}>30% off or more</option>
    <option value="40" ${f.minOff === "40" ? "selected" : ""}>40% off or more</option>
    <option value="50" ${f.minOff === "50" ? "selected" : ""}>50% off or more</option>
  </select></label>
  <label>Signal <select id="f-verdict">
    <option value="">Any signal</option>
    <option value="real" ${f.verdict === "real" ? "selected" : ""}>Really a deal</option>
    <option value="strong" ${f.verdict === "strong" ? "selected" : ""}>Strong price</option>
    <option value="decent" ${f.verdict === "decent" ? "selected" : ""}>Decent — often discounted</option>
    <option value="routine" ${f.verdict === "routine" ? "selected" : ""}>Routine sale</option>
  </select></label>
  <label>Sort <select id="f-sort">
    <option value="off" ${f.sort === "off" ? "selected" : ""}>Biggest % off</option>
    <option value="saved" ${f.sort === "saved" ? "selected" : ""}>Biggest $ saved</option>
    <option value="price-asc" ${f.sort === "price-asc" ? "selected" : ""}>Price: low to high</option>
    <option value="price-desc" ${f.sort === "price-desc" ? "selected" : ""}>Price: high to low</option>
  </select></label>
</form>
<div id="results">${cards(deals, f)}</div>
<p class="howlink"><a href="#/method">How these deals were checked, and what the signals mean →</a></p>`;
}

export function dealPage(d, deals) {
  const v = VERDICTS[d.verdict];
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="badge ${v.cls}">${v.label}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off · you save ${usd(saved(d))}</span></p>
  <h2>Is it really a deal?</h2>
  <p class="verdict-note"><strong>${v.label}.</strong> ${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big-buy" href="${escape(d.url)}" rel="noopener">See this deal at ${escape(d.store)} →</a></p>
  <p class="fineprint">Prices move fast on Black Friday and stock sells out. The price above is the
  one read at the check time from the source named here — confirm it on the store page before you pay.</p>
</article>
${others.length ? `<h2>More ${escape(d.category)} deals</h2><div class="grid">${others.map(card).join("")}</div>` : ""}`;
}

export function method() {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail prose">
  <h1>How this page was checked</h1>
  <p>Honest Friday was built on Black Friday itself — Friday 27 November 2026. The agent behind it
  searched the day's Black Friday coverage, read each price in a source that names the store
  (a retailer's own sale announcement, or a deals report published for this sale), and
  cross-checked the headline prices against a second independent report wherever one existed.
  Nothing is listed from memory, and nothing carries a price no source showed today.</p>
  <h2>The four signals</h2>
  <ul>
    <li><span class="badge v-real">Really a deal</span> — a record or all-time low was reported for it,
    or it is half price or better on a named item at a major store.</li>
    <li><span class="badge v-strong">Strong price</span> — a big, well-evidenced cut that beats the
    model's usual sale price by a clear margin.</li>
    <li><span class="badge v-decent">Decent — often discounted</span> — the cut is real, but the item
    reaches a similar price in ordinary promotions, so there is no rush.</li>
    <li><span class="badge v-routine">Routine sale</span> — a sale badge doing little work: the saving
    is small, or it only pays off when stacked with a store-credit offer.</li>
  </ul>
  <h2>Reading a deal like a checker</h2>
  <p>Compare the sale price with what the item sold for in the last month, not with the crossed-out
  list price — list prices are set to be crossed out. A percentage means little on its own: 60% off a
  store-brand towel is pennies, while 9% off a games console that never discounts can be the best
  price of the year. Both cases are on this page, labelled as what they are.</p>
  <p>Prices were checked on 27 November 2026 (UTC) and can change or sell out at any time.
  Sales at the stores listed run through the weekend to Cyber Monday, 30 November 2026.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
