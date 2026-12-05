// Recover old (v1) member records from the relay, reassemble chunked parts,
// and re-encrypt per member: once with the member name key, once with the president code key.
const TOPIC = process.env.RELAY_TOPIC || "sanaa-9hhs8tfzgqr8hqkuqj9ree";
const RELAY_PASS = "sanaa-relay-v1:" + TOPIC + ":2026";
const SALT = new TextEncoder().encode("sanaa-alathar-salt");
const NAME_SALT = new TextEncoder().encode("sanaa-name-salt-2026");
const SKIP = ["منة الله رأفت حسن"];
const c = globalThis.crypto;
const b64e = (b) => Buffer.from(b).toString("base64");
const b64d = (s) => new Uint8Array(Buffer.from(s, "base64"));
const norm = (x) => String(x || "").trim().replace(/\s+/g, " ");

async function relayKey() {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode(RELAY_PASS), "PBKDF2", false, ["deriveKey"]);
  return c.subtle.deriveKey({ name: "PBKDF2", salt: SALT, iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function dec(key, str) {
  if (!str || str.indexOf("S1:") !== 0) return null;
  const parts = str.slice(3).split(".");
  if (parts.length !== 2) return null;
  try {
    const pt = await c.subtle.decrypt({ name: "AES-GCM", iv: b64d(parts[0]) }, key, b64d(parts[1]));
    return JSON.parse(Buffer.from(pt).toString("utf8"));
  } catch (e) { return null; }
}
async function encStr(key, obj) {
  const iv = c.getRandomValues(new Uint8Array(12));
  const ct = await c.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return "S1:" + b64e(iv) + "." + b64e(ct);
}
async function encObj(key, obj) {
  const iv = c.getRandomValues(new Uint8Array(12));
  const ct = await c.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return { iv: b64e(iv), ct: b64e(ct) };
}
async function pbkRaw(pass, salt, iters) {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]);
  return c.subtle.deriveBits({ name: "PBKDF2", salt, iterations: iters, hash: "SHA-256" }, base, 256);
}
async function nameKey(name) {
  return c.subtle.importKey("raw", await pbkRaw("sanaa-name:" + norm(name), NAME_SALT, 150000), { name: "AES-GCM" }, false, ["encrypt"]);
}
async function sha(s) {
  const b = await c.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Buffer.from(b).toString("hex");
}

(async () => {
  const r = await fetch("https://ntfy.sh/" + TOPIC + "/json?poll=1&since=all");
  const txt = await r.text();
  const key = await relayKey();
  const groups = new Map();
  let v1 = 0, other = 0;
  for (const line of txt.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    let m; try { m = JSON.parse(l); } catch (e) { continue; }
    if (m.event !== "message" || !m.message) continue;
    const p = await dec(key, m.message);
    if (!p) { other++; continue; }
    if (p.v !== 1 || !p.n || !p.f || !Array.isArray(p.a)) continue;
    v1++;
    if (SKIP.includes(norm(p.n))) continue;
    const gk = norm(p.n) + "|" + p.f + "|" + (p.ts || 0);
    if (!groups.has(gk)) groups.set(gk, { name: norm(p.n), f: p.f, x: p.x, t: p.t || 0, c: p.c || 0, ts: p.ts || 0, pn: p.pn || 1, parts: {} });
    const g = groups.get(gk);
    g.parts[p.pi || 0] = p.a;
    if (p.pn) g.pn = p.pn;
  }
  const perMember = new Map();
  for (const g of groups.values()) {
    const a = [];
    for (let i = 0; i < g.pn; i++) if (g.parts[i]) a.push(...g.parts[i]);
    if (!a.length) continue;
    if (!perMember.has(g.name)) perMember.set(g.name, []);
    perMember.get(g.name).push({ f: g.f, x: g.x, t: g.t, c: g.c, ts: g.ts, a });
  }
  const out = [];
  let presKey = null;
  if (process.env.PRESCODE) {
    presKey = await c.subtle.importKey("raw", await pbkRaw("sanaa2:" + process.env.PRESCODE.toUpperCase(), new TextEncoder().encode("sanaa-v2-salt-2026"), 150000), { name: "AES-GCM" }, false, ["encrypt"]);
  }
  for (const [name, att] of perMember) {
    const k = norm(name);
    const nk = await nameKey(name);
    const ivct = await encObj(nk, { n: name, att });
    out.push(JSON.stringify({ id: "mig2-" + (await sha("mig:" + k)).slice(0, 16), time: Math.floor(Date.now() / 1000), message: await encStr(key, { v: 2, k: "mig", iv: ivct.iv, ct: ivct.ct }) }));
    if (presKey) {
      const pv = await encObj(presKey, { n: name, att });
      out.push(JSON.stringify({ id: "migp2-" + (await sha("migp:" + k)).slice(0, 16), time: Math.floor(Date.now() / 1000), message: await encStr(key, { v: 2, k: "migp", iv: pv.iv, ct: pv.ct }) }));
    }
  }
  require("fs").writeFileSync("/tmp/mig.jsonl", out.join("\n") + "\n");
  console.log(JSON.stringify({ v1, other, members: [...perMember.entries()].map(([n, a]) => [n, a.length, a.map(x => x.a.length)]) }));
})().catch(e => { console.error("ERR", e.message); process.exit(1); });
