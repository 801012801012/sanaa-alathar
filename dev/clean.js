const TOPIC = "sanaa-9hhs8tfzgqr8hqkuqj9ree";
const RELAY_PASS = "sanaa-relay-v1:" + TOPIC + ":2026";
const SALT = new TextEncoder().encode("sanaa-alathar-salt");
const NAME_SALT = new TextEncoder().encode("sanaa-name-salt-2026");
const TARGET = "منة الله رأفت حسن";
const CODE = "2MZGYA";
const c = globalThis.crypto;
const b64d = (s) => new Uint8Array(Buffer.from(s, "base64"));
const norm = (x) => String(x || "").trim().replace(/\s+/g, " ");
async function relayKey() {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode(RELAY_PASS), "PBKDF2", false, ["deriveKey"]);
  return c.subtle.deriveKey({ name: "PBKDF2", salt: SALT, iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
}
async function dec(key, str) {
  if (!str || str.indexOf("S1:") !== 0) return null;
  const parts = str.slice(3).split(".");
  try {
    const pt = await c.subtle.decrypt({ name: "AES-GCM", iv: b64d(parts[0]) }, key, b64d(parts[1]));
    return JSON.parse(Buffer.from(pt).toString("utf8"));
  } catch (e) { return null; }
}
async function nameKey(name) {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode("sanaa-name:" + norm(name)), "PBKDF2", false, ["deriveBits"]);
  const raw = await c.subtle.deriveBits({ name: "PBKDF2", salt: NAME_SALT, iterations: 150000, hash: "SHA-256" }, base, 256);
  return c.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"]);
}
async function sha(s) {
  const b = await c.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Buffer.from(b).toString("hex");
}
(async () => {
  const file = process.argv[2] || "/tmp/db3/log.jsonl";
  const mid = (await sha("sanaa:" + CODE.toUpperCase())).slice(0, 16);
  const nk = await nameKey(TARGET);
  const key = await relayKey();
  const lines = require("fs").readFileSync(file, "utf8").split("\n");
  const keep = [], dropped = [];
  for (const l of lines) {
    const t = l.trim();
    if (!t) continue;
    let m; try { m = JSON.parse(t); } catch (e) { keep.push(t); continue; }
    const p = await dec(key, m.message);
    let drop = false;
    if (p) {
      if (p.id === mid) drop = true;
      if (p.k === "mig") {
        try {
          const pt = await c.subtle.decrypt({ name: "AES-GCM", iv: b64d(p.iv) }, nk, b64d(p.ct));
          const inner = JSON.parse(Buffer.from(pt).toString("utf8"));
          if (norm(inner.n) === norm(TARGET)) drop = true;
        } catch (e) {}
      }
    }
    (drop ? dropped : keep).push(t);
  }
  require("fs").writeFileSync(file, keep.join("\n") + (keep.length ? "\n" : ""));
  console.log(JSON.stringify({ kept: keep.length, dropped: dropped.length }));
})().catch(e => { console.error("ERR", e.message); process.exit(1); });
