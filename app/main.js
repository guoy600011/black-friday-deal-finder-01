// DealCheck — the finder itself: it renders the deal cards from data.js and
// wires the search box, the category chips and the store / discount / verdict /
// sort controls. Every control re-filters the same in-memory list; nothing is
// fetched, so the page works fully offline.

import { CATEGORIES, DEALS, STORES, VERDICTS } from './data.js';

const state = { q: '', category: 'All', store: '', minDisc: 0, verdict: '', sort: 'pct' };

const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const money = (v) => '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2));
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

function card(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="deal">
    <div class="dtop"><span class="store">${d.store.toUpperCase()}</span><span class="off">${pctOff(d)}% OFF</span></div>
    <h3>${d.product}</h3>
    <div class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">save ${money(d.was - d.price)}</span></div>
    <p class="blurb">${d.blurb}</p>
    <span class="verdict ${v.cls}">${v.label}</span>
    <div class="evidence">${d.evidence}</div>
    <div class="meta">Read in: ${d.source} · checked ${d.checked}</div>
    <a class="go" href="${d.link}" target="_blank" rel="noopener">See it at ${d.store} →</a>
  </article>`;
}

function visible() {
  let list = DEALS.filter((d) =>
    (state.category === 'All' || d.category === state.category) &&
    (state.store === '' || d.store === state.store) &&
    pctOff(d) >= state.minDisc &&
    (state.verdict === '' || d.verdict === state.verdict) &&
    (state.q === '' || (d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(state.q)));
  if (state.sort === 'pct') list.sort((a, b) => pctOff(b) - pctOff(a));
  else if (state.sort === 'save') list.sort((a, b) => (b.was - b.price) - (a.was - a.price));
  else list.sort((a, b) => a.price - b.price);
  return list;
}

function render() {
  const list = visible();
  countEl.textContent = `${list.length} of ${DEALS.length} checked deals shown`;
  grid.innerHTML = list.length > 0 ? list.map(card).join('') : `<div class="empty">No checked deals match that — loosen a filter and the list comes back.</div>`;
}

// Category chips.
const chipsEl = document.getElementById('catChips');
chipsEl.innerHTML = ['All', ...CATEGORIES].map((c) => `<button data-cat="${c}" class="${c === 'All' ? 'active' : ''}">${c}</button>`).join('');
chipsEl.querySelectorAll('button').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.category = btn.dataset.cat;
    chipsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });
});

// Store select.
const storeSel = document.getElementById('storeSel');
storeSel.innerHTML = `<option value="">All stores</option>` + STORES.map((s) => `<option value="${s}">${s}</option>`).join('');
storeSel.addEventListener('change', () => { state.store = storeSel.value; render(); });
document.getElementById('discSel').addEventListener('change', (e) => { state.minDisc = Number(e.target.value); render(); });
document.getElementById('verdictSel').addEventListener('change', (e) => { state.verdict = e.target.value; render(); });
document.getElementById('sortSel').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

// Screenshot states: #/audio, #/tvs, #/laptops, #/home, #/smart, #/gaming open
// the finder pre-filtered, so a screenshot can show one shelf at a time.
const HASH_CATEGORY = { audio: 'Audio', tvs: 'TVs', laptops: 'Laptops & Tech', home: 'Home', smart: 'Smart Home', gaming: 'Phones & Gaming' };
function applyHash() {
  const key = location.hash.replace(/^#\/?/, '');
  if (HASH_CATEGORY[key]) {
    state.category = HASH_CATEGORY[key];
    chipsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.cat === state.category));
    render();
  }
}
window.addEventListener('hashchange', applyHash);
applyHash();
render();
