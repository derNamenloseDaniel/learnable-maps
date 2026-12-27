// Has a country got or lost official Street View? Compares two public sources with the "sv" values in geoguessr/learn/data/world.js.
// node tools/coverage/check.js [--forget XK]   prints JSON: [{title, body}], one per finding. --forget: act as if we did not have that country (to try it out)
// .github/workflows/coverage.yml runs it every week and opens an issue per finding. Nothing on the site changes by itself.
const fs = require("fs"), path = require("path");
const WIKI = "https://en.wikipedia.org/w/index.php?title=Google_Street_View_coverage&action=raw", FEED = "https://virtualstreets.org/index.php/feed/";
const DAYS = 15; // two runs, so that one that failed loses nothing. The same finding is reported once: see the workflow
const SAME = {"Åland Islands":"AX", "Federated States of Micronesia":"FM", "São Tomé and Príncipe":"ST", "Sao Tome and Principe":"ST", "Macao":"MO", "Macau":"MO", "United States Virgin Islands":"VI", "Czech Republic":"CZ", "Türkiye":"TR", "State of Palestine":"PS", "Palestinian territories":"PS", "The Bahamas":"BS", "Swaziland":"SZ", "The Gambia":"GM", "Cote d'Ivoire":"CI", "Côte d'Ivoire":"CI", "Burma":"MM", "East Timor":"TL", "Democratic Republic of the Congo":"CD", "South Georgia":"GS"};
// Looked at by hand. "wiki": Wikipedia says something else than we do, and we stay with ours. The reason is the value
const KNOWN = JSON.parse(fs.readFileSync(path.join(__dirname, "known.json"), "utf8"));

const js = fs.readFileSync(path.join(__dirname, "../../geoguessr/learn/data/world.js"), "utf8"), OUR = {};
(function walk(o) { for (const k in o) if (o[k] && typeof o[k] === "object") { if ("sv" in o[k]) OUR[k] = {n:o[k].n, sv:o[k].sv}; walk(o[k]); } })(JSON.parse(js.slice(js.indexOf(" = ") + 3).trim().replace(/;$/, "")));
const forget = process.argv[process.argv.indexOf("--forget") + 1]; if (process.argv.includes("--forget") && OUR[forget]) OUR[forget].sv = 0;
const CODE = {...Object.fromEntries(Object.entries(OUR).map(([k, v]) => [v.n, k])), ...SAME};

async function get(url) {
  for (let i = 0; ; i++) try {
    const r = await fetch(url, {headers:{"User-Agent":"coverage-check/1.0 (weekly)"}, signal:AbortSignal.timeout(30000)}); if (!r.ok) throw Error(r.status);
    return await r.text();
  } catch (e) { if (i === 2) throw Error(`${url}: ${e.message}`); await new Promise(r => setTimeout(r, 5000 * (i + 1))); }
}
const plain = s => s.replace(/<!--.*?-->/gs, "").replace(/<ref[^>]*\/>/g, "").replace(/<ref.*?<\/ref>/gs, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{flag\|([^}|]*)[^}]*\}\}/g, "$1");

function wiki(text) {
  const a = text.indexOf("===Current coverage==="), b = text.indexOf("Future coverage", a), has = new Set(), odd = []; if (a < 0 || b < 0) throw Error("Wikipedia: the table is not where it was");
  let rows = 0;
  for (const row of plain(text.slice(a, b)).split(/^\|-.*$/m)) {
    const m = row.match(/^\s*\|\s*(?:style="[^"]*"\s*\|\s*)?'''(.+?)'''\s*(\*?)/); if (!m) continue; rows++;
    const star = m[2] || /\*$/.test(m[1]), n = m[1].replace(/\*$/, "").trim(), k = CODE[n];
    if (!star) continue; if (k) has.add(k); else odd.push(n);
  }
  if (rows < 120 || has.size < 100) throw Error(`Wikipedia: only ${rows} rows, ${has.size} of them known. Has the table changed?`);
  const page = "https://en.wikipedia.org/wiki/Google_Street_View_coverage#Current_coverage", out = [];
  for (const k in OUR) if (!KNOWN.wiki[k] && has.has(k) !== (OUR[k].sv === 2)) out.push(has.has(k) ? {title:`Street View: Wikipedia lists ${OUR[k].n} as covered`, body:`We do not (sv: ${OUR[k].sv}).\n\n${page}`} : {title:`Street View: Wikipedia no longer lists ${OUR[k].n} as covered`, body:`We do.\n\n${page}`});
  for (const n of odd) if (!KNOWN.names[n]) out.push({title:`Street View: Wikipedia lists ${n}, a name we do not know`, body:`Add it to SAME in tools/coverage/check.js or to names in known.json.\n\n${page}`});
  return {out, rows, has:has.size};
}
function feed(text) {
  const items = text.match(/<item>.*?<\/item>/gs) || [], out = []; if (!items.length) throw Error("VirtualStreets: no posts in the feed");
  const un = s => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]*>/g, " ").replace(/&#8217;|&#039;/g, "'").replace(/&amp;/g, "&").replace(/&[#\w]+;/g, " ").replace(/\s+/g, " ").trim(), tag = (x, t) => un((x.match(new RegExp(`<${t}>(.*?)</${t}>`, "s")) || [])[1] || "");
  for (const x of items) {
    const title = tag(x, "title"), at = new Date(tag(x, "pubDate")); if (Date.now() - at > DAYS * 864e5 || /apple|look around|yandex|naver|baidu/i.test(title)) continue;
    const said = `${title}. ${tag(x, "description")} ${tag(x, "content:encoded")}`.split(/(?<=[.!?])\s+/), names = {};
    for (const n in CODE) { const k = CODE[n]; if (OUR[k]?.sv === 2 || names[k]) continue; const re = new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u");
      const s = said.find(s => re.test(s) && /\b(releas|publish|launch|first coverage|first street view|now available|goes live|went live|added|adds|receiv|introduc|new country)/i.test(s) && !/apple|look around|yandex|border/i.test(s)); if (s) names[k] = s.slice(0, 300); }
    if (Object.keys(names).length) out.push({title:`Street View: news about ${Object.keys(names).map(k => OUR[k].n).join(", ")} (${at.toISOString().slice(0, 10)})`, body:`We do not list these as covered. It may only be a plan.\n\n${Object.values(names).map(s => "> " + s).join("\n\n")}\n\n${tag(x, "link")}`});
  }
  return {out, posts:items.length};
}
(async () => {
  const bad = [], out = [], say = [];
  for (const [url, read] of [[WIKI, wiki], [FEED, feed]]) try { const r = read(await get(url)); out.push(...r.out); say.push(JSON.stringify({...r, out:r.out.length})); } catch (e) { bad.push(e.message); }
  console.error(`we have ${Object.values(OUR).filter(v => v.sv === 2).length}`, say.join(" "), bad.length ? "NOT READ: " + bad.join("; ") : ""); console.log(JSON.stringify(out, null, 1)); if (bad.length) process.exitCode = 1; // the workflow still reports what the other source gave, then fails: GitHub sends a mail
})();
