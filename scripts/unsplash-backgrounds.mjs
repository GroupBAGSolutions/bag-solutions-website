/**
 * Elige las fotos de fondo de cada sección desde la API de Unsplash y las guarda en
 * src/content/backgrounds.json. El sitio no llama a la API en el build: solo usa ese JSON
 * y carga las imágenes directo desde images.unsplash.com (hotlinking, como pide Unsplash).
 *
 * Uso (desde web/):
 *   node --env-file=.env scripts/unsplash-backgrounds.mjs              rellena los huecos que falten (sin registrar)
 *   node --env-file=.env scripts/unsplash-backgrounds.mjs --reroll home/faq svc/web/cta
 *                                                                      cambia esas fotos por otras
 *   node --env-file=.env scripts/unsplash-backgrounds.mjs --track      registra el uso de las fotos elegidas
 *
 * Flujo: elegir → revisar (y --reroll las que no sirvan) → --track.
 *
 * Reglas: nunca Unsplash+ (llevan marca de agua sin licencia), solo horizontales y grandes,
 * y ninguna foto se repite en todo el sitio.
 * La app en modo demo tiene 50 peticiones por hora: el script se detiene antes de agotarlas
 * y se puede volver a correr más tarde para terminar el registro (--track).
 */
import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.UNSPLASH_ACCESS_KEY;
if (!KEY) {
  console.error("Falta UNSPLASH_ACCESS_KEY (corre con: node --env-file=.env …)");
  process.exit(1);
}
const OUT = new URL("../src/content/backgrounds.json", import.meta.url);
const API = "https://api.unsplash.com";
const RESERVE = 2; // peticiones que se dejan libres

const svc = (id, q, tiers = true) => ({
  query: q,
  slots: [`svc/${id}/hero`, `svc/${id}/incl`, ...(tiers ? [`svc/${id}/tiers`] : []), `svc/${id}/faq`, `svc/${id}/others`, `svc/${id}/cta`],
});

/** Grupos de búsqueda: cada slot toma un resultado distinto de su búsqueda. */
const GROUPS = [
  { query: "modern office workspace computer", slots: ["home/hero", "services/hero", "about/hero"] },
  { query: "technology devices desk minimal", slots: ["home/services"] },
  { query: "team planning whiteboard", slots: ["home/process", "services/process", "about/process"] },
  { query: "team collaboration office", slots: ["home/about", "about/about", "about/values"] },
  { query: "business conversation coffee meeting", slots: ["home/faq", "about/faq", "contact/main", "thanks/main"] },
  { query: "city skyline night lights", slots: ["home/cta", "services/cta", "about/cta", "blog/cta"] },
  svc("web", "web design laptop screen"),
  svc("ai", "smartphone messaging chat"),
  svc("crm", "sales team meeting"),
  svc("erp", "warehouse inventory logistics", false),
  svc("auto", "automation machine industry"),
  svc("dash", "data analytics dashboard screen"),
  { query: "notebook writing desk", slots: ["blog/hero"] },
  { query: "customer relationship sales", slots: ["post/crm-a-medida/article", "post/crm-a-medida/cta"] },
  { query: "spreadsheet accounting finance", slots: ["post/senales-erp/article", "post/senales-erp/cta"] },
  { query: "workflow gears process", slots: ["post/automatizar-primero/article", "post/automatizar-primero/cta"] },
  { query: "documents paperwork desk", slots: ["legal/privacy", "legal/terms", "legal/cookies"] },
];

let remaining = Infinity;
async function api(pathOrUrl) {
  if (remaining <= RESERVE) throw new Error("RATE");
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${API}${pathOrUrl}`;
  const res = await fetch(url, { headers: { Authorization: `Client-ID ${KEY}`, "Accept-Version": "v1" } });
  remaining = Number(res.headers.get("x-ratelimit-remaining") ?? remaining);
  if (res.status === 403 || res.status === 429) throw new Error("RATE");
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} en ${url}`);
  return res.json();
}

const ok = (p) =>
  !p.premium && !p.plus && p.urls?.raw?.startsWith("https://images.unsplash.com/") &&
  p.width >= 2400 && p.width / p.height >= 1.3;

const slim = (p) => ({
  id: p.id,
  raw: p.urls.raw,
  color: p.color,
  width: p.width,
  height: p.height,
  alt: p.alt_description ?? "",
  author: p.user.name,
  profile: p.user.links.html,
  page: p.links.html,
  download: p.links.download_location,
  tracked: false,
});

const args = process.argv.slice(2);
const track = args.includes("--track");
const reroll = new Set(args.includes("--reroll") ? args.slice(args.indexOf("--reroll") + 1).filter((a) => !a.startsWith("--")) : []);

let data = { slots: {}, rejected: [] };
try {
  data = JSON.parse(await readFile(OUT, "utf8"));
  data.rejected ??= [];
} catch {}
for (const s of reroll) {
  if (data.slots[s]) data.rejected.push(data.slots[s].id);
  delete data.slots[s];
}
const used = new Set([...Object.values(data.slots).map((p) => p.id), ...data.rejected]);

const save = () => writeFile(OUT, JSON.stringify({ ...data, slots: Object.fromEntries(Object.entries(data.slots).sort()) }, null, 2) + "\n");

try {
  if (!track) {
    for (const g of GROUPS) {
      const missing = g.slots.filter((s) => !data.slots[s]);
      if (!missing.length) continue;
      const r = await api(`/search/photos?query=${encodeURIComponent(g.query)}&per_page=30&orientation=landscape&content_filter=high`);
      const pool = r.results.filter((p) => ok(p) && !used.has(p.id));
      for (const s of missing) {
        const p = pool.shift();
        if (!p) { console.warn(`  sin candidatos para ${s} («${g.query}»)`); continue; }
        used.add(p.id);
        data.slots[s] = slim(p);
        console.log(`  ${s.padEnd(34)} ${p.id}  ${p.user.name}`);
      }
      await save();
    }
  }
  // Registro de uso (download_location) de cada foto elegida, solo con --track.
  for (const p of track ? Object.values(data.slots) : []) {
    if (p.tracked) continue;
    await api(p.download);
    p.tracked = true;
    await save();
  }
  const pend = Object.values(data.slots).filter((p) => !p.tracked).length;
  console.log(pend ? `Listo. ${pend} fotos sin registrar: corre con --track después de revisarlas.` : "Listo. Todas las fotos registradas.");
} catch (e) {
  await save();
  if (e.message !== "RATE") throw e;
  const pend = Object.values(data.slots).filter((p) => !p.tracked).length;
  console.log(`Límite por hora alcanzado. Faltan ${pend} registros: vuelve a correr con --track en una hora.`);
}
console.log(`Peticiones restantes esta hora: ${remaining}`);
