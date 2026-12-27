/* www.learnablemaps.com leads to learnablemaps.com: the progress lies in the browser, one place for each address */
export default { fetch: r => { const u = new URL(r.url); return Response.redirect("https://learnablemaps.com" + u.pathname + u.search, 301); } };
