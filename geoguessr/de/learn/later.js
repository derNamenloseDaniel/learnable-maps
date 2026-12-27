/* made by learn/tools/translate.js from learn/later.js and learn/tools/de/, do not edit */
/* The watch list: quizzes to learn later. A view ("france-phone/1", <map>/<view> as in use.js) gets on it with the bookmark. Name, picture and address come from the catalog.
   No like: a like says "I enjoy this", see history.js.
     Later.has(view)  Later.toggle(view): is it on the list now?  Later.list(): the views on it, the newest first
     Later.button(view)  a small button with the bookmark, Later.button(view, true)  with words. Clicks are handled here, for the whole page. The look: history.css, beside the like
   After every change, also one from another tab or device: the event "later" on window.
   learn.later  {view: [changed, 1 on the list or 0 taken off]}. What was taken off stays in there, so that another device hears of it: the last click on each view counts (sync.js) */
"use strict";
window.Later = (() => {
  const KEY = "learn.later", load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; } }, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 3.500h11a1 1 0 0 1 1 1v16l-6.500-4.600-6.500 4.600v-16a1 1 0 0 1 1-1z"/></svg>';
  const of = view => { const [k, id] = String(view).split("/"), m = window.LEARN_CATALOG?.maps.find(m => m.key === k), o = m?.modes.find(o => String(o.id) === id); return o && {m, o}; }; // a view that does not exist any more is not shown, but kept
  const has = view => !!load()[view]?.[1], list = () => Object.entries(load()).filter(([v, e]) => e?.[1] && of(v)).sort((a, b) => b[1][0] - a[1][0]).map(e => e[0]);
  const tip = on => on ? "Von der Merkliste nehmen" : "Merken";
  const button = (view, words) => { const on = has(view); return `<button type="button" class="later${words ? " say" : ""}" data-later="${esc(view)}" aria-pressed="${on}"${words ? "" : ' aria-label="Merken"'} title="${tip(on)}">${MARK}${words ? '<span><i>Merken</i><i>Gemerkt</i></span>' : ""}</button>`; };
  let was = localStorage.getItem(KEY); const told = () => { was = localStorage.getItem(KEY); for (const b of document.querySelectorAll("[data-later]")) { const on = has(b.dataset.later); b.setAttribute("aria-pressed", on); b.title = tip(on); } dispatchEvent(new Event("later")); };
  function toggle(view) {
    if (!of(view)) return false; const all = load(), on = !all[view]?.[1]; all[view] = [Math.max(Date.now(), ...Object.values(all).map(e => (e?.[0] || 0) + 1)), on ? 1 : 0]; // later than all before, also if the clock of the other device is ahead
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} told(); window.Sync?.touch(true); return has(view);
  }
  const seat = (e, view) => { if (e && e.dataset.v !== view) { e.dataset.v = view; e.innerHTML = button(view, true); } }; // the button of a map page: another one only when the view changes
  document.addEventListener("click", e => { const b = e.target.closest?.("[data-later]"); if (b && toggle(b.dataset.later)) window.NAV?.move(b, "pop"); });
  const look = () => { if (localStorage.getItem(KEY) !== was) told(); }; for (const n of ["synced", "storage", "pageshow"]) addEventListener(n, look);
  return {has, toggle, list, button, seat, of, MARK};
})();
