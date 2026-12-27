/* made by learn/tools/translate.js from learn/party.js and learn/tools/de/, do not edit */
/* The party: how the lobby of live.js looks (sky, planet, figures on discs, the tiles of the code), and the page learnable-party.html with HOST and JOIN. What happens in a party is in live.js, the looks are in party.css.
   A party without a quiz has this page as its quiz ("hall"): so every part that goes to the quiz of a lobby comes here, also in an older version. */
"use strict";
window.Party = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), $e = s => document.querySelector(s), HALL = "learnable-party.html", here = LEARN_PAGE === HALL, hall = q => q?.page === HALL;
  const day = new Date(window.LEARN_DAY || Date.now()), snowy = [11, 0, 1].includes(day.getMonth());

  /* ---- the scene ---- */
  /* a globe of provinces: six-sided areas whose corners are pushed around, always the same ones. Where the waves are low there is sea */
  const globe = () => {
    const R = 34, W = R * Math.sqrt(3), wild = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); }, out = [];
    for (let r = 0; r < 11; r++) for (let c = 0; c < 17; c++) { const x = c * W + (r % 2 ? W / 2 : 0), y = 30 + r * R * 1.5, h = Math.sin(x / 95 + 1.2) + Math.sin(y / 60 + x / 170) + Math.sin((x + y) / 130 + 2); if (h < -.15) continue; out.push(`<path class="${"abc"[(r * 2 + c) % 3]}" d="M${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 180 * (60 * k - 90), px = Math.round(x + R * Math.cos(a)), py = Math.round(y + R * Math.sin(a)), u = Math.round(px / 6), v = Math.round(py / 6); return `${(px + (wild(u, v) - .5) * 22).toFixed(0)} ${(py + (wild(v, u + 9) - .5) * 22).toFixed(0)}`; }).join("L")}z"/>`); }
    return out.join("");
  };
  const sky = () => `<div class="psky" aria-hidden="true"><i class="pst"></i><i class="pst two"></i><i class="pglow"></i><i class="pglow two"></i><svg class="planet" viewBox="0 0 1000 1000"><defs><radialGradient id="ptg" cx=".5" cy=".1" r=".9"><stop stop-color="#7d5be8"/><stop offset=".45" stop-color="#4427a0"/><stop offset="1" stop-color="#1c0f52"/></radialGradient><clipPath id="ptc"><circle cx="500" cy="500" r="480"/></clipPath></defs><circle cx="500" cy="500" r="480" fill="url(#ptg)"/><g clip-path="url(#ptc)">${globe()}</g><circle cx="500" cy="500" r="478" fill="none" stroke="#c9b6ff" stroke-width="2.500" opacity=".9"/></svg>${snowy ? '<i class="psn"></i><i class="psn two"></i>' : ""}</div>`;
  /* the body is ours, from the logo: who has no picture is the pin with the hat */
  const PIN = '<g class="pin" transform="translate(80 121) scale(1.02)" stroke-linejoin="round"><path d="M-21.300-28.900A30 30 0 1 1 21.300-28.900L2.800-10.200A4 4 0 0 1-2.800-10.200z" fill="#ffd84d" stroke="#152347" stroke-width="5"/><circle cy="-50" r="23" fill="#fff"/><path d="M-19-86v14a19 5 0 0 0 38 0v-14z" fill="#5fae22" stroke="#152347" stroke-width="4"/><path d="M-31.800-86L0-98.200 31.800-86 0-73.800z" fill="#97e851" stroke="#152347" stroke-width="4"/><path d="M31.200-85.800V-66" stroke="#97e851" stroke-width="4"/><circle cx="31.200" cy="-64" r="5" fill="#97e851"/><path class="eyes" d="M-13-52.800a3.300 3.300 0 0 1 6.600 0v6.600a3.300 3.300 0 0 1-6.600 0zM6.400-52.800a3.300 3.300 0 0 1 6.600 0v6.600a3.300 3.300 0 0 1-6.600 0z" fill="#152347"/><path d="M-10-38h20q-2 7.500-10 7.500t-10-7.500z" fill="#152347"/></g>';
  const arm = x => `<g class="arm ${x}"><path d="${x === "l" ? "M55 122Q38 134 36 150" : "M105 122Q122 134 124 150"}" fill="none" stroke="var(--coat)" stroke-width="17" stroke-linecap="round"/><circle cx="${x === "l" ? 35 : 125}" cy="156" r="10" fill="var(--scarf)"/></g>`;
  const COATS = [["#3d7df2", "#ffc93c"], ["#ea5146", "#fff1c9"], ["#25b08b", "#ff9f43"], ["#9a5cf0", "#7ef0d0"], ["#f08a24", "#4a4fd8"], ["#e0589f", "#ffe27a"]], coat = n => { const [a, b] = COATS[n % COATS.length]; return `--coat:${a};--scarf:${b}`; }, hash = s => [...String(s)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  /* body and head are two pictures: so the graphics card moves them, and nothing is drawn again while they breathe */
  const figure = (n, k) => { const pic = k?.p && k.p !== "none" ? Cosmetics.face(k.p, k) : ""; return `<div class="ptfig" style="${coat(n)}"><svg class="body" viewBox="0 0 160 206" aria-hidden="true"><path d="M66 164v22M94 164v22" stroke="#2b2559" stroke-width="17" stroke-linecap="round"/><path d="M52 194h25a6 6 0 0 0 0-12H66q-14 2-14 12zM83 194h25q0-10-14-12H83z" fill="#171238"/>${arm("l")}${arm("r")}<path d="M52 122q0-12 28-12t28 12l5 44q-33 12-66 0z" fill="var(--coat)"/><path d="M80 112v58" stroke="#0003" stroke-width="3"/><path d="M47 160q33 12 66 0l1 7q-34 12-68 0z" fill="#fff5"/><path d="M88 118l16-2 4 30-13 3z" fill="var(--scarf)"/></svg><svg class="head" viewBox="0 0 160 206" aria-hidden="true">${PIN}<path d="M54 116q26 14 52 0l1 9q-27 14-54 0z" fill="var(--scarf)"/></svg><i class="cpic"${pic ? "" : " hidden"}>${pic}</i></div>`; };
  const disc = '<i class="ptdisc" aria-hidden="true"></i>', tiles = c => [...c].map(n => `<b>${n}</b>`).join("");
  /* ---- up to six: three on the left, three on the right. Everybody keeps the place while they are here, so nothing jumps. In teams the left ones are blue, the right ones red ---- */
  const six = () => { const slot = n => `<button type="button" class="slot free" data-n="${n}" disabled>${disc}<i class="fig"></i><span class="ptplate"><i class="crown" hidden></i><b></b><em hidden></em></span><span class="say"></span><span class="cworn" hidden></span></button>`; return `<div class="ptsix" hidden><p class="ptname"></p><div class="ptteam">${[0, 1, 2].map(slot).join("")}</div><div class="ptmid"><i class="ptvs" aria-hidden="true"></i><button type="button" class="btn" data-l="side">Team wechseln</button></div><div class="ptteam">${[3, 4, 5].map(slot).join("")}</div></div>`; };
  const slot = (d, no) => d.querySelector(no === "me" ? ".slot.me" : `.slot[data-who="${no}"]`), put = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  function places(d, st) { // who stands where: {number of a player: place}
    const was = d.at || {}, now = {}, sides = st.mode === "sides", me = st.me && st.all[st.seat], fits = (n, p) => !sides || (n > 2) === !!p.side; for (const p of st.all) if (was[p.no] !== undefined && fits(was[p.no], p)) now[p.no] = was[p.no];
    for (const p of me ? [me, ...st.all.filter(p => p !== me)] : st.all) if (now[p.no] === undefined) now[p.no] = (sides ? p.side ? [4, 3, 5] : [1, 2, 0] : [1, 4, 0, 5, 2, 3]).find(n => !Object.values(now).includes(n)); return d.at = now;
  }
  function drawSix(d, st, doing) {
    const at = places(d, st), sides = st.mode === "sides", mine = st.me && st.all[st.seat], n = st.me?.side; d.classList.toggle("sides", sides); const b = d.querySelector("[data-l=side]"); b.hidden = !sides || !st.me; b.disabled = st.phase === "play" || st.all.filter(p => p.side === 1 - n).length > 2;
    for (const e of d.querySelectorAll(".slot")) {
      const i = +e.dataset.n, p = st.all.find(p => at[p.no] === i), fig = e.querySelector(".fig"), coat = sides ? i > 2 ? 1 : 0 : i, sig = p ? [coat, JSON.stringify(p.k), !!window.AVATARS].join() : "", s = e.querySelector(".say"), w = e.querySelector(".cworn"), worn = p ? Cosmetics.titleOf(p.k) : "", crown = e.querySelector(".crown"), won = e.querySelector("em"), name = e.querySelector("b"); e.disabled = !p; e.classList.toggle("free", !p); e.classList.toggle("me", !!p && p === mine); e.classList.toggle("isready", !!p?.ready); e.classList.toggle("away", !!p && !p.on); if (p) e.dataset.who = p.no; else delete e.dataset.who;
      if (fig.dataset.sig !== sig) { fig.dataset.sig = sig; fig.innerHTML = p ? figure(coat, p.k) : ""; } if (crown.hidden === !!p?.host) { crown.hidden = !p?.host; if (!crown.firstChild) crown.innerHTML = d.querySelector(".seat .crown").innerHTML; } put(name, p ? p.name || "Gast" : ""); name.className = p ? Cosmetics.tint(p.k).trim() : ""; won.hidden = !p?.wins; put(won, String(p?.wins || "")); put(s, p ? doing(p) : ""); s.classList.toggle("yes", !!p?.ready); if (w.dataset.was !== worn) { w.dataset.was = worn; w.innerHTML = worn; w.hidden = !worn; }
    }
  }
  const again = (e, c) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 900); };
  let known = null; // who has already been seen in this lobby, so that nobody hops twice
  function draw(d, st, code, doing) { // after every change, from draw() in live.js
    const who = st?.all || st?.who || [st?.me, st?.you], boss = who.find(p => p?.host), seats = [...d.querySelectorAll(".seat")], all = who.filter(Boolean).length + (st?.crowd?.length || 0), t = boss ? `Party von ${boss.name}` : "Party", h = d.querySelector("h2 span"); if (h.textContent !== t) h.textContent = t; if (st?.many) drawSix(d, st, doing); d.querySelector(".ptn b").textContent = all || 1;
    seats.forEach((e, i) => { const p = who[i], pic = e.querySelector(".cpic"); e.classList.toggle("isready", !!p?.ready); e.classList.toggle("away", !!p && !p.on); if (!p?.k?.p || p.k.p === "none") pic.hidden = true; });
    const cw = d.querySelector(".ptcardw[data-no]"); if (cw && !(st?.crowd || []).concat(st?.all || []).some(c => c.no === +cw.dataset.no)) cw.remove(); // they have left
    const now = {code, l:[...who.filter(p => p?.on).map(p => p.name), ...(st?.crowd || []).map(c => "w" + c.no)]}; if (known?.code === code && st && !st.kept) for (const [i, p] of who.entries()) if (p?.on && !known.l.includes(p.name)) again(st.many ? slot(d, p.no) : seats[i], "new"); if (st && !st.kept) known = now;
  }
  const act = (d, s, st) => again(st?.many ? slot(d, s === "me" ? s : st.all[s]?.no) : s === "me" ? d.querySelector(".seat") : d.querySelectorAll(".seat")[s], "wave");

  /* ---- a click on somebody: a small card. The host can let them play or remove them ---- */
  const plate = (d, html, back) => { // a window inside the lobby
    shut(d); const e = document.createElement("div"); e.className = "ptmaps"; e.classList.add("ptcardw"); e.innerHTML = `<div role="group"><button type="button" class="x" aria-label="Schließen">×</button>${html}</div>`; d.append(e);
    const end = () => { e.remove(); d.querySelector(back)?.focus(); }; e.onclick = v => { if (v.target === e || v.target.closest(".x")) end(); }; e.onkeydown = v => { if (v.key === "Escape") { v.preventDefault(); v.stopPropagation(); end(); } }; e.querySelector(".x").focus(); return e;
  }, show = (d, code, qr) => plate(d, `<div class="cqr">${qr}</div><p class="ccode">${tiles(code)}</p>`, ".ccode"); // to be scanned from this screen
  const shut = d => d.querySelector(".ptcardw")?.remove();
  function card(d, st, no) {
    const w = st?.crowd?.find(c => c.no === +no), c = w || st?.all?.find(p => p.no === +no), n = c && esc(c.name || "Gast"); if (!c) return; const kick = `<button type="button" class="btn kick" data-kick="${c.no}" title="Aus der Lobby entfernen"></button>`, idle = st.phase !== "play", tools = !st.me?.host || c.no === st.me.no ? "" : w ? (st.many && c.old ? "<p>Zum Mitspielen muss die Seite dort neu geladen werden.</p>" : st.many && (st.all.length > 5 || !idle) ? "" : `<button type="button" class="btn main" data-swap="${c.no}">Mitspielen lassen</button>`) + kick : (idle && st.mode === "sides" && st.all.filter(p => p.side !== c.side).length < 3 ? `<button type="button" class="btn" data-side="${c.no}">Ins andere Team</button>` : "") + (idle ? `<button type="button" class="btn" data-stand="${c.no}">Zusehen lassen</button>` : "") + kick;
    plate(d, `<div class="ptwho">${disc}${figure(w ? hash(c.name) : st.mode === "sides" ? c.side : d.at?.[c.no] || 0, c.k)}<b class="${Cosmetics.tint(c.k)}">${n}</b><div class="cworn">${Cosmetics.worn(c.k)}</div></div>${tools ? `<div class="row">${tools}</div>` : ""}`, `[data-who="${no}"]`).dataset.no = no;
  }

  /* ---- a quiz has to be chosen, and this page has none: the list of all maps ---- */
  function maps(d, go) {
    const {maps, categories} = LEARN_CATALOG, by = {}; for (const m of maps) if (/^learnable-/.test(m.page)) (by[categories.find(c => c.id === m.cat)?.title || m.topic] ||= []).push(m);
    d.querySelector(".ptmaps")?.remove(); const e = document.createElement("div"); e.className = "ptmaps"; e.innerHTML = `<div><button type="button" class="x" aria-label="Schließen">×</button><h3>Karte wählen</h3><input type="search" autocomplete="off" placeholder="Suchen" aria-label="Suchen"><div class="ptlist">${Object.entries(by).map(([t, l]) => `<section><h4>${esc(t)}</h4>${l.map(m => `<button type="button" data-map="${m.page}">${esc(HIST.nameOf(m))}</button>`).join("")}</section>`).join("")}</div></div>`; d.append(e);
    const f = e.querySelector("input"), end = () => { e.remove(); d.querySelector("[data-l=quiz]")?.focus(); }; f.oninput = () => { const v = f.value.trim().toLowerCase(); e.querySelectorAll("[data-map]").forEach(b => { b.hidden = !b.textContent.toLowerCase().includes(v); }); e.querySelectorAll("section").forEach(s => { s.hidden = !s.querySelector("[data-map]:not([hidden])"); }); };
    e.onclick = v => { const b = v.target.closest("[data-map]"); if (b) go(b.dataset.map); else if (v.target === e || v.target.closest(".x")) end(); }; e.onkeydown = v => { if (v.key === "Escape") { v.preventDefault(); v.stopPropagation(); end(); } }; if (matchMedia("(pointer:fine)").matches) f.focus(); else e.querySelector(".x").focus();
  }

  /* ---- the page: host or join ---- */
  const say = t => { const e = $e("#ptsay"); if (e) e.textContent = t; };
  if (here) {
    Duel.kit = {link:() => HALL, keys:() => ["-"], title:"Party", tags:() => [], row:() => false, look() {}, seat() {}, what:() => "", spot:() => "", start() {}, other() {}, all:() => ["-"]};
    const start = () => {
      $e("#ptsky").innerHTML = sky(); const f = $e("#ptcode"), box = $e("#pttiles"), show = () => { const v = f.value.replace(/\D/g, "").slice(0, 6); if (f.value !== v) f.value = v; box.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<b class="${i === v.length ? "on" : ""}">${v[i] || ""}</b>`).join(""); return v; };
      const go = async () => { const v = show(); if (v.length < 6 || f.disabled) return; f.disabled = true; say("Party wird gesucht …"); const t = await Live.find(v); say(t); f.disabled = false; if (t) { f.focus(); f.select(); } }; f.oninput = () => { say(""); go(); }; $e("#ptjoin").onsubmit = e => { e.preventDefault(); if (f.value.length < 6) { say("Der Code hat sechs Ziffern."); f.focus(); } else go(); }; show();
      $e("#pthost").onclick = () => Live.party(); const q = new URLSearchParams(location.search); if (q.has("host") || q.has("join")) history.replaceState(history.state, "", location.pathname + location.hash); if (q.has("host")) Live.party(); else if (q.has("join")) f.focus();
    }; if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
  }
  return {six, slot, HALL, here, hall, sky, figure, disc, tiles, draw, act, maps, card, shut, show, say, hash, get quiz() { return {page:HALL, query:"", title:"Party", what:[], n:1, check:Duel.check(["-"])}; }};
})();
