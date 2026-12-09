import type { Database } from "./database.server";
import { HttpError, rateLimit } from "./security.server";
import {
  buildResult,
  cadastralMapUrl,
  parcelIdOf,
  parseAddressCode,
  parseCandidate,
  parseSuggestions,
  validPoint,
  type ProverkaResponse,
  type ProverkaResult,
} from "@/lib/proverka";

/**
 * Prověrka nemovitosti. Všechna volání ČÚZK jdou přes tento server: klíč API KN
 * (env CUZK_API_KEY) se nikdy neposílá do prohlížeče, výsledky se drží 24 hodin a web si
 * hlídá denní strop pod limitem klíče (1000 volání/den). Volají se jen bezplatné služby;
 * list vlastnictví a vlastníky (placené WSDP) si makléř pořizuje ručně.
 */
const RUIAN = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN";
const GEOCODE = `${RUIAN}/Vyhledavaci_sluzba_nad_daty_RUIAN/MapServer/exts/GeocodeSOE`;
const ADDRESS_LAYER = `${RUIAN}/Prohlizeci_sluzba_nad_daty_RUIAN/MapServer/1/query`;
const KN = "https://api-kn.cuzk.gov.cz/api/v1";
/** Rezerva pod limitem klíče pro ruční práci makléře se stejným klíčem. */
const DAILY_CAP = 900;

export type ProverkaDeps = {
  fetch: typeof fetch;
  apiKey: string | undefined;
  cacheGet: (key: string) => Promise<ProverkaResult | null>;
  cacheSet: (key: string, value: ProverkaResult) => Promise<void>;
  /** Započítá jedno volání API KN; vyhodí chybu, když je denní strop vyčerpaný. */
  spend: () => Promise<void>;
};

async function getJson(deps: ProverkaDeps, url: string, headers: Record<string, string> = {}) {
  const response = await deps.fetch(url, { headers, signal: AbortSignal.timeout(6000) });
  return {
    status: response.status,
    json: response.ok ? ((await response.json()) as unknown) : null,
  };
}

/** Adresa z našeptávače → parcela a stavba. Jakákoli chyba končí „unavailable“, ne pádem. */
export async function lookupProperty(
  deps: ProverkaDeps,
  magicKey: string,
  text: string,
): Promise<ProverkaResponse> {
  try {
    const query = new URLSearchParams({ magicKey, SingleLine: text, outSR: "4326", f: "json" });
    const place = parseCandidate(
      (await getJson(deps, `${GEOCODE}/findAddressCandidates?${query}`)).json,
    );
    if (!place) return { ok: false, reason: "not_found" };
    const layer = new URLSearchParams({
      geometry: `${place.lon},${place.lat}`,
      geometryType: "esriGeometryPoint",
      inSR: "4326",
      distance: "3",
      units: "esriSRUnit_Meter",
      outFields: "kod,adresa",
      returnGeometry: "false",
      f: "json",
    });
    const address = parseAddressCode((await getJson(deps, `${ADDRESS_LAYER}?${layer}`)).json);
    if (!address) return { ok: false, reason: "not_found" };

    const cacheKey = `kn:${address.code}`;
    const cached = await deps.cacheGet(cacheKey);
    if (cached) return { ok: true, result: cached };
    if (!deps.apiKey) return { ok: false, reason: "unavailable" };

    const auth = { ApiKey: deps.apiKey };
    await deps.spend();
    const stavba = await getJson(deps, `${KN}/Stavby/AdresniMisto/${address.code}`, auth);
    if (stavba.status === 404) return { ok: false, reason: "not_found" };
    if (!stavba.json) return { ok: false, reason: "unavailable" };
    const parcelId = parcelIdOf(stavba.json);
    let parcela: unknown = null;
    if (parcelId !== null) {
      await deps.spend();
      parcela = (await getJson(deps, `${KN}/Parcely/${parcelId}`, auth)).json;
    }
    const result = buildResult(stavba.json, parcela, address.address || text);
    if (!result) return { ok: false, reason: "not_found" };
    await deps.cacheSet(cacheKey, result);
    return { ok: true, result };
  } catch (error) {
    console.error("Prověrka:", error instanceof Error ? error.message : error);
    return { ok: false, reason: "unavailable" };
  }
}

const json = (data: unknown, cache = "no-store") =>
  Response.json(data, { headers: { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });

function databaseDeps(db: Database): ProverkaDeps {
  return {
    fetch,
    apiKey: process.env["CUZK_API_KEY"]?.trim() || undefined,
    cacheGet: async (key) => {
      const [row] = await db.query<{ body: ProverkaResult }>(
        "SELECT body FROM api_cache WHERE key=$1 AND expires_at>now()",
        [key],
      );
      return row?.body ?? null;
    },
    cacheSet: async (key, value) => {
      await db.query(
        `INSERT INTO api_cache(key,body,expires_at) VALUES ($1,$2::jsonb,now()+interval '24 hours')
         ON CONFLICT(key) DO UPDATE SET body=EXCLUDED.body, expires_at=EXCLUDED.expires_at`,
        [key, JSON.stringify(value)],
      );
    },
    spend: () => rateLimit(db, "kn-day", DAILY_CAP, 86_400),
  };
}

/** Veřejné koncové body /api/proverka*. Vrací null, když cesta nepatří prověrce. */
export async function handleProverka(
  db: Database,
  request: Request,
  url: URL,
  ip: string,
): Promise<Response | null> {
  if (request.method !== "GET") return null;
  if (url.pathname === "/api/proverka/naseptavac") {
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
    if (q.length < 3) return json({ items: [] });
    await rateLimit(db, `proverka-suggest:${ip}`, 120, 600);
    try {
      const query = new URLSearchParams({ text: q, maxSuggestions: "8", f: "json" });
      const response = await fetch(`${GEOCODE}/suggest?${query}`, {
        signal: AbortSignal.timeout(5000),
      });
      return json({ items: response.ok ? parseSuggestions(await response.json()) : [] });
    } catch {
      return json({ items: [] });
    }
  }
  if (url.pathname === "/api/proverka") {
    const key = url.searchParams.get("key") ?? "";
    const text = (url.searchParams.get("text") ?? "").trim().slice(0, 200);
    if (!/^[\w-]{1,40}$/.test(key) || text.length < 3) throw new HttpError(422, "Vyberte adresu.");
    try {
      await rateLimit(db, `proverka:${ip}`, 12, 3600);
    } catch {
      // Návštěvník nedostane chybu, ale nabídku ruční prověrky.
      return json({ ok: false, reason: "unavailable" } satisfies ProverkaResponse);
    }
    return json(await lookupProperty(databaseDeps(db), key, text));
  }
  if (url.pathname === "/api/proverka/mapa") {
    const x = Number(url.searchParams.get("x"));
    const y = Number(url.searchParams.get("y"));
    if (!validPoint(x, y)) throw new HttpError(422, "Neplatné souřadnice.");
    await rateLimit(db, `proverka-map:${ip}`, 60, 3600);
    const response = await fetch(cadastralMapUrl(x, y), { signal: AbortSignal.timeout(8000) });
    if (!response.ok || !response.headers.get("content-type")?.includes("image/png"))
      throw new HttpError(502, "Katastrální mapa není dostupná.");
    return new Response(await response.arrayBuffer(), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return null;
}
