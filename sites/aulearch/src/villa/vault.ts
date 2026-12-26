import "server-only";
import {
  createDecipheriv,
  createHmac,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Owners' plans live in this PUBLIC repo only as AES-256-GCM files (owners-data/*.bin),
// sealed by scripts/seal-owners.mjs. OWNERS_KEY opens them and is set in Vercel only.

export type Room = [name: string, m2: number, dims: string, boxes: number[][]];
export type Floor = {
  name: string;
  img: string;
  rooms: Room[];
  /** Axonometric picture of this floor. Every floor shares one camera, so they stack. */
  iso?: string;
  /** Outline of that picture in %, the area that can be pressed. */
  shape?: [number, number][];
};
export type Villa = {
  name: string;
  facts: [string, string][];
  size: [number, number];
  floors: Floor[];
  /** Dashed corner lines above each floor: x, y on this floor, y on the next, in % of the picture's width. */
  posts?: [x: number, below: number, above: number][][];
  /** Room between two floors in % of the picture's width, for a deep house whose floors would hide each other. */
  gap?: number;
  hero: string;
  heroFit?: "contain";
  heroAt?: string;
  shots: [string, string][];
  shotsTitle?: string;
  ratio?: string;
  note?: string;
  /** Tips about this very house, by stage number. Sealed here because the repo is public. */
  tips?: Record<string, [title: string, text: string][]>;
};
type Account = { id: string; names: string[]; salt: string; hash: string };

/** The studio's own account: sees every owner's stage and photos, has no villa. */
export const STUDIO = "studio";

export const COOKIE = "aule_villa";
export const DAYS = 60;

const master = () => {
  const k = Buffer.from(process.env.OWNERS_KEY ?? "", "base64url");
  return k.length === 32 ? k : null;
};
export const vaultReady = () => master() !== null;

const sub = (label: string) =>
  createHmac("sha256", master()!).update(label).digest();
const fileId = (name: string) =>
  createHmac("sha256", sub("name")).update(name).digest("hex").slice(0, 32);

async function open(name: string) {
  const id = fileId(name);
  const b = await readFile(path.join(process.cwd(), "owners-data", `${id}.bin`));
  const d = createDecipheriv("aes-256-gcm", sub("enc"), b.subarray(0, 12));
  d.setAAD(Buffer.from(id));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]);
}
const openJson = async <T,>(name: string) =>
  JSON.parse((await open(name)).toString("utf8")) as T;

const latinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660));
const cleanName = (s: string) => s.trim().toLowerCase();
const cleanCode = (s: string) =>
  latinDigits(s).toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function checkLogin(name: string, code: string) {
  const list = await openJson<Account[]>("accounts");
  const a = list.find((x) => x.names.includes(cleanName(name)));
  // Hash even for an unknown name, so timing doesn't tell which names exist.
  const got = scryptSync(cleanCode(code), a?.salt ?? "none", 32);
  const want = Buffer.from(a?.hash ?? "".padEnd(64, "0"), "hex");
  return timingSafeEqual(got, want) && a ? a : null;
}

const sign = (body: string) =>
  createHmac("sha256", sub("sign")).update(body).digest("base64url");

export function sessionFor(a: Account) {
  // Part of the code's hash goes in, so a new code signs everyone out.
  const body = Buffer.from(
    JSON.stringify([a.id, Date.now() + DAYS * 864e5, a.hash.slice(0, 12)]),
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** The signed-in owner's id, or null. */
export async function currentOwner() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw || !vaultReady()) return null;
  await connection(); // the expiry check needs the real time, never a prefetch
  const [body, mac = ""] = raw.split(".");
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const [id, exp, ver] = JSON.parse(
    Buffer.from(body, "base64url").toString("utf8"),
  ) as [string, number, string];
  if (Date.now() > exp) return null;
  const acc = (await openJson<Account[]>("accounts")).find((x) => x.id === id);
  return acc?.hash.startsWith(ver) ? id : null;
}

/** Signed-in owner with a villa; the studio account is not one. */
export async function currentVilla() {
  const id = await currentOwner();
  return id === STUDIO ? null : id;
}

export const ownerIds = async () =>
  (await openJson<Account[]>("accounts")).map((a) => a.id).filter((id) => id !== STUDIO);

export const villaOf = (id: string) => openJson<Villa>(`${id}/villa`);

/** One of this owner's own pictures; anything else is null. */
export async function pictureOf(id: string, file: string) {
  const v = await villaOf(id);
  const own = [v.hero, ...v.shots.map((s) => s[0]), ...v.floors.flatMap((f) => (f.iso ? [f.img, f.iso] : [f.img]))];
  return own.includes(file) ? open(`${id}/${file}`) : null;
}
