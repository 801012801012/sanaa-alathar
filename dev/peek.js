const T = "sanaa-9hhs8tfzgqr8hqkuqj9ree";
const P = "sanaa-relay-v1:" + T + ":2026";
const c = globalThis.crypto;
const b64d = (s) => new Uint8Array(Buffer.from(s, "base64"));
(async () => {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode(P), "PBKDF2", false, ["deriveKey"]);
  const key = await c.subtle.deriveKey({ name: "PBKDF2", salt: new TextEncoder().encode("sanaa-alathar-salt"), iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const r = await fetch("https://ntfy.sh/" + T + "/json?poll=1&since=all");
  const txt = await r.text();
  for (const line of txt.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    let m; try { m = JSON.parse(t); } catch (e) { continue; }
    if (!m.message || !m.message.startsWith("S1:")) continue;
    const [iv, ct] = m.message.slice(3).split(".");
    try {
      const pt = await c.subtle.decrypt({ name: "AES-GCM", iv: b64d(iv) }, key, b64d(ct));
      const p = JSON.parse(Buffer.from(pt).toString());
      if (p.v === 1) console.log(p.n, "|", p.f, "| x=" + p.x, "| ts=" + (p.ts || "NONE"), "| id=" + ((p.a && p.a[0] && p.a[0].id) || "legacy"));
    } catch (e) {}
  }
})();
