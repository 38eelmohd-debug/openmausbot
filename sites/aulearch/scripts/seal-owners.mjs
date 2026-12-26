// Seals owners' plans for this public repo. The source folder stays OUTSIDE the repo.
//   OWNERS_KEY=... node scripts/seal-owners.mjs /path/to/source
// Source: accounts.json  {"ID": {"names": ["name"], "code": "XXXX-XXXX"}}
//         ID/villa.json  the Villa type in src/villa/vault.ts, plus its pictures beside it.
import { createCipheriv, createHmac, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
const key = Buffer.from(process.env.OWNERS_KEY ?? "", "base64url");
if (!src || key.length !== 32) {
  console.error("Usage: OWNERS_KEY=<32 bytes, base64url> node scripts/seal-owners.mjs <source folder>");
  process.exit(1);
}
const mac = (k, v) => createHmac("sha256", k).update(v).digest();
const [enc, name, iv, salt] = ["enc", "name", "iv", "salt"].map((l) => mac(key, l));

const files = new Map();
function seal(label, data) {
  const id = mac(name, label).toString("hex").slice(0, 32);
  // Nonce from the content: the same file seals to the same bytes, so git sees no change.
  const nonce = createHmac("sha256", iv).update(id).update(data).digest().subarray(0, 12);
  const c = createCipheriv("aes-256-gcm", enc, nonce);
  c.setAAD(Buffer.from(id));
  const body = Buffer.concat([c.update(data), c.final()]);
  files.set(`${id}.bin`, Buffer.concat([nonce, c.getAuthTag(), body]));
}

const accounts = JSON.parse(fs.readFileSync(path.join(src, "accounts.json"), "utf8"));
const list = Object.entries(accounts).map(([id, a]) => {
  const code = a.code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length < 8) throw new Error(`${id}: the code needs 8 characters or more`);
  const s = mac(salt, `${id}:${code}`).toString("hex").slice(0, 32);
  return { id, names: a.names.map((n) => n.trim().toLowerCase()), salt: s, hash: scryptSync(code, s, 32).toString("hex") };
});
const names = list.flatMap((a) => a.names);
if (new Set(names).size !== names.length) throw new Error("Two owners share a sign-in name");
seal("accounts", Buffer.from(JSON.stringify(list)));

for (const { id } of list) {
  if (id === "studio") continue; // our own account: sees owners' photos, has no villa
  const v = JSON.parse(fs.readFileSync(path.join(src, id, "villa.json"), "utf8"));
  seal(`${id}/villa`, Buffer.from(JSON.stringify(v)));
  for (const f of new Set([v.hero, ...v.shots.map((s) => s[0]), ...v.floors.flatMap((x) => (x.iso ? [x.img, x.iso] : [x.img]))]))
    seal(`${id}/${f}`, fs.readFileSync(path.join(src, id, f)));
}

const out = path.join(import.meta.dirname, "..", "owners-data");
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (f.endsWith(".bin") && !files.has(f)) fs.rmSync(path.join(out, f));
for (const [f, b] of files) fs.writeFileSync(path.join(out, f), b);
console.log(`${list.length} owners, ${files.size} sealed files`);
