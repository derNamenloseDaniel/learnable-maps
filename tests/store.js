// The store of sync/ on this computer, for tests that need a lobby. const {start, end} = require("./store.js"); start() gives back its address
const path = require("path"), fs = require("fs"), os = require("os"), { spawn, execSync } = require("child_process"), z = ms => new Promise(r => setTimeout(r, ms)); let server = null, dir = null;
async function start(site) { // site: where the store finds the questions of the quiz of the day. Without it nowhere: it never asks the real site
  const port = 20000 + Math.floor(Math.random() * 9000), at = `http://127.0.0.1:${port}`; dir = fs.mkdtempSync(path.join(os.tmpdir(), "store-")); let log = "";
  server = spawn(`npx -y wrangler@4.177.0 dev --config "${path.join(__dirname, "../sync/wrangler.jsonc")}" --ip 127.0.0.1 --port ${port} --inspector-port ${port + 200} --persist-to "${dir}" --var LOCAL:1${site ? ` --var SITE:${site}` : ""} --show-interactive-dev-session=false`, { shell: true, cwd: dir, detached: process.platform !== "win32", env: { ...process.env, WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true", CI: "1" } });
  server.stdout.on("data", d => log += d); server.stderr.on("data", d => log += d); for (let i = 0; i < 180; i++) { try { if ((await (await fetch(at + "/x")).json()).error) return at; } catch {} await z(500); } throw Error("the store did not start: " + log.slice(-600));
}
function end() { if (server) try { if (process.platform === "win32") execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: "ignore" }); else process.kill(-server.pid); } catch {} server = null; } // its files stay in the folder for temporary files
module.exports = { start, end };
