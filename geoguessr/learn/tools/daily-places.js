/* Questions inside a country for the "Quiz of the day": daily.js asks for them, see QUIZ.md "Quiz of the day".
   They come from the pages themselves (settings, hints, real numbers) and their data, so nothing is written twice. A view is <map>/<level> as in tools/plan/use.json
   learn/daily-maps/<map>-<level>.js   the map of one view, loaded when its question is near: {fit, base, items: {two letters: {n, d, l, b, p: its part, h: what it has}}, de}
   Areas have two capital letters like countries: the store (sync/worker.js) takes only those as an answer */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), G = path.join(__dirname, "../.."), DIR = path.join(G, "learn/daily-maps"), read = f => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
/* what is asked and as what: phone and roads show a real number, regions the name, the others a picture. Another view of this kind needs one line here, use 2 or 3 in use.json, and `node daily.js again` */
const VIEWS = {
  "france-phone/1": "phone", "brazil-phone/1": "phone", "germany-phone/1": "phone", "italy-phone/1": "phone", "japan-phone/1": "phone", "thailand-phone/1": "phone",
  "thailand-roads/1": "roads", "ireland-roads/1": "roads", "poland-roads/1": "roads", "usa-signs/sign": "signs", "canada-signs/sign": "signs", "india-languages/all": "writing", "japan-poles/plate": "poles",
  "usa-states/state": "regions", "canada-provinces/province": "regions", "brazil-states/state": "regions", "germany-states/state": "regions"
};
const SMALL = 3.5; // an area with less room than this (pixels from its middle to its border on the smallest phone, map 300 x 220) is never asked: a finger does not find it
const use = () => JSON.parse(read(path.join(G, "../tools/plan/use.json"))).views, catalog = () => { const w = {}; w.window = w; vm.runInContext(read(path.join(G, "learn/catalog.js")), vm.createContext(w)); return w.LEARN_CATALOG.maps; };
const from = s => { let a = 7; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function page(m, lang) { // window.LEARN and window.LEARN_DATA of a page
  const t = read(path.join(G, lang || "", m.page)), w = { document: { documentElement: { lang: lang || "en" } }, location: { search: "", hash: "" } }; w.window = w; vm.createContext(w); vm.runInContext(read(path.join(G, `learn/data/${m.key}.js`)), w);
  for (const [, s] of t.matchAll(/<script>([\s\S]*?)<\/script>/g)) if (/window\.LEARN\s*=/.test(s)) vm.runInContext(s, w); return w;
}
const names = (key, lang) => { let o = {}; const f = path.join(G, lang, `learn/names/${key}.js`); if (fs.existsSync(f)) vm.runInNewContext(read(f), { ["_" + lang]: { names: v => { o = v || o; } } }); return o.LEARN_DATA || {}; };
const codes = ks => { const out = {}, used = new Set(), AZ = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]; for (const k of [...ks].sort()) { // the same every time, as long as the areas stay
  const up = k.toUpperCase().replace(/[^A-Z\d]/g, ""), own = /^\d+$/.test(up) ? up.padStart(2, "9").slice(-2).replace(/\d/g, d => AZ[d]) : up.slice(0, 2).replace(/\d/g, d => AZ[d]).padEnd(2, "X"); let c = own; for (let i = 0; used.has(c); i++) c = own[0] + AZ[i]; used.add(c); out[k] = c; } return out; };

let known = null; function all() { // {view: {kind, use, lv, land, questions: {id: question}, map}}
  if (known) return known; known = {}; const U = use(), maps = catalog();
  for (const [view, kind] of Object.entries(VIEWS)) {
    const [key, mode] = view.split("/"), m = maps.find(x => x.key === key), lv = m.modes.find(x => String(x.id) === mode).lv, W = page(m), C = W.LEARN, D = W.LEARN_DATA, L = C.layers.find(l => String(l.id) === mode), own = D.layers[mode], fit = own.fit || D.fit, I = own.items, DE = names(key, "de"), C2 = page(m, "de").LEARN, L2 = C2.layers.find(l => String(l.id) === mode), de = k => DE.layers?.[mode]?.items?.[k] || {};
    if (!(U[view]?.use > 1)) throw Error(`${view}: not useful enough for the quiz of the day (tools/plan/use.json)`);
    const ks = Object.keys(I).filter(k => I[k].d && !I[k].on), id = codes(ks), inside = g => ks.filter(k => I[k].g === g).length, part = k => kind === "regions" && inside(I[k].g) > 1 && inside(I[k].g) < ks.length - 1 ? I[k].g : null, number = kind === "phone" || kind === "roads";
    const code = k => L.show === "abbr" && I[k].a || k, say = k => number ? code(k) === k && kind === "phone" || kind === "roads" ? `${code(k)}…` : code(k) : null; // 04, or 1… where only the first digit counts
    const items = {}, dn = {}, dp = {}; for (const k of ks) { const v = I[k], g = part(k); items[id[k]] = { n: v.n, d: v.d, l: v.l, b: v.b, ...(v.i ? { i: v.i } : {}), ...(v.z ? { z: v.z } : {}), ...(g ? { p: L.groups[g].n } : {}), ...(number ? { h: `[${say(k)}]` } : kind !== "regions" && v.img ? { h: v.img } : {}) }; if (de(k).n) dn[id[k]] = de(k).n; if (g && L2.groups[g].n !== L.groups[g].n) dp[id[k]] = L2.groups[g].n; }
    const base = {}; for (const x of ["land", "borders", "lines", "names"]) if (D.base?.[x]) base[x] = D.base[x];
    const map = { fit, base, items, de: { n: dn, p: dp, names: Object.fromEntries(Object.entries(DE.base?.names || {}).filter(([, v]) => v[0]).map(([i, v]) => [i, v[0]])) } };
    const at = Object.fromEntries(ks.map(k => [id[k], I[k].n])), questions = {};
    for (const k of ks) { const v = I[k], room = Math.max(...v.l.map(l => l[2])) * Math.min(300 / (fit[2] - fit[0]), 220 / (fit[3] - fit[1])); if (v.skip || room < SMALL || (L.same || []).some(s => s.includes(k)) || !number && kind !== "regions" && !v.img) continue;
      const q = { id: `${view}/${k}`, view, k: kind, lv, n: number ? say(k) : v.n, on: [id[k]] }, t = {}, tip = L.hints?.[k] || "", tip2 = L2.hints?.[k] || ""; q.at = at;
      if (number) { const r = from(q.id), c = code(k), front = c !== k && c.endsWith(k) ? c.slice(0, -k.length) : "", rnd = (a, b) => a + Math.floor(r() * (b - a + 1)), fs = C.formats(k, rnd).filter(s => !/\{\d|xx/.test(s) && (kind === "roads" || !front || s.includes(front + "{}")) && s.replace("{}", k).length < 19), s = fs[rnd(0, fs.length - 1)]; if (!s) throw Error(`${q.id}: no number to show`); q.t = front && s.includes(front + "{}") ? s.replace(front + "{}", `[${c}]`) : s.replace("{}", `[${k}]`); }
      else if (kind === "regions") { q.t = v.n; if (de(k).n) t.t = de(k).n; } else q.img = v.img;
      q.hint = String(tip).replace(/<[^>]+>/g, ""); if (tip2 && tip2 !== tip) t.hint = String(tip2).replace(/<[^>]+>/g, ""); if (!number && de(k).n) t.n = de(k).n; if (Object.keys(dn).length) t.at = dn; if (Object.keys(t).length) q.de = t; questions[q.id] = q; }
    known[view] = { view, kind, use: U[view].use, lv, land: m.country, questions, map };
  }
  return known;
}
const nameOf = view => view.replace("/", "-") + ".js", fileOf = view => `/* made by learn/tools/daily.js from learn/data/${view.split("/")[0]}.js, do not edit */\n(window.LEARN_PLACES ||= {})[${JSON.stringify(view)}] = ${JSON.stringify(all()[view].map)};\n`;
function write() { fs.mkdirSync(DIR, { recursive: true }); const on = new Set(Object.keys(VIEWS).map(nameOf)); for (const v of Object.keys(VIEWS)) { const f = path.join(DIR, nameOf(v)), s = fileOf(v); if (!fs.existsSync(f) || read(f) !== s) fs.writeFileSync(f, s); } for (const f of fs.readdirSync(DIR)) if (!on.has(f)) fs.unlinkSync(path.join(DIR, f)); }
const check = () => Object.keys(VIEWS).filter(v => { const f = path.join(DIR, nameOf(v)); return !fs.existsSync(f) || read(f) !== fileOf(v); }).map(v => `learn/daily-maps/${nameOf(v)} is out of date, run node geoguessr/learn/tools/daily.js`);
module.exports = { all, write, check, use, VIEWS, nameOf, DIR, from };
