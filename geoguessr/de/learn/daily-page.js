/* made by learn/tools/translate.js from learn/daily-page.js and learn/tools/de/, do not edit */
/* The page of the quiz of the day (learnable-daily.html): before, the round itself with quiz.js, and the result. Days, streak and storage: daily.js. See QUIZ.md, "Quiz of the day"
   quiz.js calls LEARN.daily where this quiz is different: every question comes once, nothing counts for the levels of a map, and it can be left and goes on later. The map is only there during a round */
"use strict";
Daily.page = (() => {
  const D = Daily, esc = D.esc, asks = new URLSearchParams(location.search), $d = s => document.querySelector(s);
  const run = D.open(), day = run ? run.d : D.today(); // yesterday's open one comes first
  let Q0 = null, ms0 = 0, trial = null; // trial: practising, the numbers of the questions. ms0: what the round has taken
  const src = u => "../learn/" + u;

  /* ---- before quiz.js: the ten questions as items of its only layer ---- */
  const fetch = () => document.write(`<script src="${"../learn/" + "daily/" + D.file(day)}.js"><\/script>`); // while the page is read, so quiz.js finds them there
  const list = () => window.LEARN_DAILY?.[day]?.q || [];
  function fill(C, data) {
    const l = C.layers[0], items = data.layers.day.items; l.hints = {}; l.also = {}; for (const v of Object.values(items)) v.p = l.groups[v.g]?.n;
    list().forEach((q, i) => { const o = {...q, ...D.lang === "de" ? q.de : {}}, k = "q" + i; items[k] = {n:o.n, on:o.on, img:o.img, g:items[o.on[0]].g, k:o.k, but:o.but, id:o.id, ...o.vs ? {vs:o.vs} : {}}; if (o.hint) l.hints[k] = o.hint; if (o.also) l.also[k] = o.also; });
    C.daily = hooks; return C;
  }

  /* ---- during the round ---- */
  const ASK = {bollards:"Welches Land hat diesen Leitpfosten?", poles:"Welches Land hat diesen Strommast?", lines:"Wo sieht die Straße so aus?", chevrons:"Wo sieht der Pfeil in der Kurve so aus?", plates:"Welches Land hat dieses Kennzeichen?", writing:"Wo steht das auf Schildern?", codes:"Welches Land hat dieses Kürzel?", pairs:"Wo gibt es das?"};
  const CAP = {bollards:"Leitpfosten", poles:"Strommast", lines:"Straßenlinie", chevrons:"Pfeil in der Kurve", plates:"Kennzeichen", writing:"Schrift auf Schildern", pairs:"Ähnliche Länder"}, cap = v => v.k === "codes" ? /^\+/.test(v.n) ? "Vorwahl" : "Internet-Endung" : CAP[(/world-(\w+)/.exec(v.img) || [])[1]] || CAP[v.k]; // above the picture: what it shows. Never the answer
  const title = () => trial ? "Übung" : `Quiz des Tages #${D.number(day)}`;
  const hooks = {
    title, cap, task:v => v.vs ? `${esc(I[v.vs[0]].n)} oder ${esc(I[v.vs[1]].n)}? Klick auf das richtige Land.` : v.on.length > 1 ? `${ASK[v.k]} Klick auf eins, das passt.` : `${ASK[v.k]} Klick auf das Land.`,
    said(Q, k) { (Q.said ||= [])[Q.log.length] = k ? I[k].t && Q.right.includes(I[k].t) ? I[k].t : k : ""; }, // Greenland counts for Denmark
    keep(Q) { // after every question and every hint. The tenth answer is the result, also when the page is closed before it is shown
      if (trial) return; const r = {d:day, log:Q.log.map(l => [l[0], Math.round(l[1]), l[2]]), a:Q.said || [], hinted:Q.reveal ? 0 : Q.hinted, ms:Math.max(0, Q.lead ? Q.ran || 0 : performance.now() - Q.t0)}; if (r.log.length < Q.keys.length) D.save(D.RUN, r); else if (!D.of(day)) D.settle(day, D.sum(r));
    },
    goOn(Q, r) { Q.log = r.log; Q.said = r.a; Q.queue = Q.keys.slice(r.log.length); for (const [f, , how] of r.log) (how === "no" ? Q.missed : Q.solved).add(f); Q.asked = r.log.length; Q.good = Q.solved.size; for (const l of [...r.log].reverse()) if (l[2] === "no") break; else Q.streak++; Q.cheered = Q.streak; Q.ran = r.ms; Q.t0 = performance.now() - r.ms; Q.shown = Duel.points(r.log); },
    finish(Q) { Q0 = Q; for (const e of document.querySelectorAll(".float")) e.remove(); /* what still floats up belongs to the round */ if (!trial) { this.keep(Q); if (D.points(D.of(day).m) >= 27) confetti(D.points(D.of(day).m) === 30 ? 1.5 : 1); } result(); scrollTo(0, 0); },
    open:start
  };
  addEventListener("pagehide", () => { if (Q && !Q.over) hooks.keep(Q); }); document.addEventListener("visibilitychange", () => { if (document.hidden && Q && !Q.over) hooks.keep(Q); });
  const show = on => { document.body.classList.toggle("dlook", on); $d("#dpage").hidden = !on; }; // the page over the map, or the map
  function play(ks, r) { // ks: the numbers of the questions
    trial = r === undefined ? ks : null; show(false); const h = $d("#hud"); h.hidden = false; begin(ks.map(i => "day/q" + i), undefined, undefined, r || undefined); document.activeElement?.blur?.();
  }
  const TEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  /* ---- before and after ---- */
  function start() {
    const e = document.createElement("section"); e.id = "dpage"; e.setAttribute("aria-label", "Quiz des Tages"); $d("main").after(e); const r = D.of(day);
    if (!r && list().length < 10) { show(true); e.innerHTML = `<div class="dbox">${D.CAL}<h2>Die Fragen wurden nicht geladen.</h2><p>Prüf deine Verbindung und versuch es noch einmal.</p><div class="dbtns"><button class="btn main" id="dagain">Neu laden</button></div></div>`; $d("#dagain").onclick = () => location.reload(); return; }
    D.clock(() => { if (!Q || Q.over) location.reload(); }); addEventListener("daily", () => { if (!Q || Q.over) result(); });
    if (run) return play(TEN, run); if (!r) return asks.has("start") ? play(TEN, null) : before(); if (list().length < 10) return result(); const no = D.missed(r); if (asks.has("practice") && no.length) play(no); else result();
  }
  function before() {
    show(true); $d("#dpage").innerHTML = `<div class="dbox">${D.CAL}<h2>Quiz des Tages #${D.number(day)}</h2><p>10 Hinweise aus aller Welt, für alle dieselben. Klick auf der Karte auf das Land.</p><ul class="drules"><li><b>3</b> Punkte für eine richtige Antwort</li><li><b>−1</b> für jeden Tipp</li><li><b>1</b> Versuch zählt, danach kannst du üben</li></ul>${D.week()}<div class="dbtns"><button class="btn main dplay" id="dplay">Spielen</button></div><p>${D.next()}</p></div>`;
    $d("#dplay").onclick = () => play(TEN, null);
  }
  const land = c => esc(I[c]?.n || c), lands = cs => cs.length > 4 ? `${cs.slice(0, 4).map(land).join(", ")} …` : cs.map(land).join(", ");
  function row(i, c, said) { // one question: the clue, what was clicked, what is right, how to recognize it
    const v = I["q" + i], tip = L.hints["q" + i] || v.but || "", ok = c > 0; return `<li class="dq ${ok ? c > 2 ? "d3" : "d1" : "d0"}"><span class="dpic"><img src="${esc(src(v.img))}" alt="Hinweis ${i + 1}"></span><div><p class="dname"><small>${i + 1}</small><b>${esc(v.n)}</b><i>${c > 0 ? "+" + c : 0}</i></p>${ok ? `<p class="dyes">✓ ${lands(v.on)}</p>` : `<p class="dno">${said ? `✗ ${land(said)}` : "✗ Nicht beantwortet"}</p><p class="dyes">✓ ${lands(v.on)}</p>`}${tip ? `<p class="dtip">${esc(tip)}</p>` : ""}</div></li>`;
  }
  const again = no => `${no.length ? `<button class="btn main" id="dmiss">Fehler üben (${no.length})</button>` : ""}<button class="btn" id="dall">Alle 10 üben</button>`;
  function wire(no) { const m = $d("#dmiss"); if (m) m.onclick = () => play(no); const a = $d("#dall"); if (a) a.onclick = () => play(TEN); }
  function result() {
    show(true); const e = $d("#dpage"), can = list().length > 9, r = D.of(day), old = day < D.today();
    if (trial) { // practice changes nothing
      const no = trial.filter((q, n) => !/^(ok|hint2?)$/.test(Q0.log[n][2])); e.innerHTML = `<div class="dbox">${D.CAL}<h2>Übung: ${trial.length - no.length} von ${trial.length} richtig</h2><p>Dein Ergebnis bleibt, wie es ist.</p><div class="dbtns">${again(no)}<button class="btn" id="dback">Zurück zum Ergebnis</button></div></div><ol class="dlist">${trial.map((q, n) => row(q, Duel.points([Q0.log[n]]), Q0.said[n])).join("")}</ol>`;
      wire(no); $d("#dback").onclick = () => { trial = null; result(); scrollTo(0, 0); }; return;
    }
    const p = D.points(r.m), no = D.missed(r), s = r.s ? Math.round(r.s / 1000) : 0;
    e.innerHTML = `<div class="dbox">${D.badge(p)}<h2>${D.medal(p)[2]}</h2><p class="dpts"><b>${p}</b> von 30 Punkten${s ? ` in ${s / 60 | 0}:${String(s % 60).padStart(2, "0")}` : ""}</p><p class="dsq" role="img" aria-label="Punkte je Frage: ${[...r.m].join(", ")}">${[...r.m].map(c => `<i class="${c === "3" ? "d3" : c === "0" ? "d0" : "d1"}"></i>`).join("")}</p>${D.week()}<div class="dbtns"><button class="btn" id="dshare">${D.ICON}Teilen</button>${can ? again(no) : ""}${old ? `<a class="btn main dplay" href="${D.PAGE}?start">Quiz von heute spielen</a>` : ""}</div>${old ? "" : `<p>${D.next()}</p>`}</div>${can ? `<ol class="dlist">${TEN.map(i => row(i, +r.m[i], r.a?.[i])).join("")}</ol>` : ""}`;
    wire(no); $d("#dshare").onclick = () => D.share(day);
  }
  return {day, fetch, fill};
})();
