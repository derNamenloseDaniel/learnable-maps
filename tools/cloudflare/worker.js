/* learnablemaps.com on Cloudflare. Files are sent by Cloudflare itself, this only answers what is no file: the same as GitHub Pages did.
   /        index.html        /world   world.html        everything else   404.html */
const HEAD = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=600" };
export default {
  async fetch(request, env) {
    const u = new URL(request.url), path = u.pathname, get = p => env.ASSETS.fetch(new URL(p, u)); // only the file: the answer to a request for a part of it would be another one
    if (!/^(GET|HEAD)$/.test(request.method)) return new Response("", { status: 405, headers: { Allow: "GET, HEAD" } });
    const file = path.endsWith("/") ? path + "index.html" : /\.[a-z0-9]+$/i.test(path) ? "" : path + ".html", r = file && await get(file), found = r && r.status === 200;
    return new Response(request.method === "HEAD" ? null : (found ? r : await get("/404.html")).body, { status: found ? 200 : 404, headers: { ...HEAD, "Content-Type": "text/html; charset=utf-8" } });
  },
};
