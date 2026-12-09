/**
 * Prověrka nemovitosti: čisté funkce nad odpověďmi veřejných služeb ČÚZK.
 * RÚIAN (našeptávač, adresní místo) je bez klíče; API KN dává bezplatné údaje o parcele
 * a stavbě – bez vlastníků a bez zástav (ty jsou jen na placeném listu vlastnictví).
 */
export interface Suggestion {
  text: string;
  key: string;
}

export interface ProverkaResult {
  address: string;
  /** Parcelní číslo, např. „2860/9“ nebo „st. 15“. */
  parcel: string;
  cadastralArea: string;
  landType: string | null;
  landUse: string | null;
  /** Výměra parcely v m². */
  area: number | null;
  lv: number | null;
  building: { type: string; use: string | null; numbers: number[] } | null;
  /** Způsoby ochrany nemovitosti (např. památková zóna). */
  protection: string[];
  /** Plomba: na nemovitosti právě probíhá řízení u katastru. */
  seal: boolean;
  /** Definiční bod v S-JTSK (EPSG:5514) pro výřez katastrální mapy. */
  point: { x: number; y: number };
  /** Ke kterému okamžiku jsou data katastru aktuální (ISO). */
  dataAsOf: string | null;
}

export type ProverkaResponse =
  { ok: true; result: ProverkaResult } | { ok: false; reason: "not_found" | "unavailable" };

type Json = Record<string, unknown>;
const obj = (value: unknown): Json | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;
const num = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const named = (value: unknown) => text(obj(value)?.["nazev"]);

/** Návrhy z RÚIAN; ponechá jen konkrétní adresní místa (ne ulice ani obce). */
export function parseSuggestions(json: unknown): Suggestion[] {
  return list(obj(json)?.["suggestions"]).flatMap((item) => {
    const s = obj(item);
    const label = text(s?.["text"]);
    const key = text(s?.["magicKey"]);
    return s?.["type"] === "AdresniMisto" && label && key ? [{ text: label, key }] : [];
  });
}

/** Poloha prvního kandidáta z geokódování (WGS-84). */
export function parseCandidate(json: unknown): { lon: number; lat: number } | null {
  const location = obj(obj(list(obj(json)?.["candidates"])[0])?.["location"]);
  const lon = num(location?.["x"]);
  const lat = num(location?.["y"]);
  return lon !== null && lat !== null ? { lon, lat } : null;
}

/** Kód adresního místa z vrstvy RÚIAN – jím se v API KN hledá stavba. */
export function parseAddressCode(json: unknown): { code: number; address: string } | null {
  const attributes = obj(obj(list(obj(json)?.["features"])[0])?.["attributes"]);
  const code = num(attributes?.["kod"]);
  return code !== null ? { code, address: text(attributes?.["adresa"]) ?? "" } : null;
}

/** ID první parcely, na které stavba stojí. */
export function parcelIdOf(stavbaJson: unknown): number | null {
  return num(obj(list(obj(obj(stavbaJson)?.["data"])?.["parcely"])[0])?.["id"]);
}

function parcelNumber(parcel: Json): string | null {
  const main = num(parcel["kmenoveCisloParcely"]);
  if (main === null) return null;
  const sub = num(parcel["poddeleniCislaParcely"]);
  // Druh číslování 1 = stavební parcela, 2 = pozemková.
  return `${parcel["druhCislovaniParcely"] === 1 ? "st. " : ""}${main}${sub ? `/${sub}` : ""}`;
}

/**
 * Složí výsledek z odpovědí API KN. Stavba je povinná, parcela může chybět (pak se vezme
 * její hlavička ze stavby). Vrací null, když odpověď neobsahuje ani parcelní číslo.
 */
export function buildResult(
  stavbaJson: unknown,
  parcelaJson: unknown,
  address: string,
): ProverkaResult | null {
  const stavba = obj(obj(stavbaJson)?.["data"]);
  if (!stavba) return null;
  const parcela = obj(obj(parcelaJson)?.["data"]) ?? obj(list(stavba["parcely"])[0]);
  if (!parcela) return null;
  const parcel = parcelNumber(parcela);
  const cadastralArea = named(parcela["katastralniUzemi"]);
  const point = obj(parcela["definicniBod"]) ?? obj(stavba["definicniBod"]);
  const x = num(point?.["x"]);
  const y = num(point?.["y"]);
  if (!parcel || !cadastralArea || x === null || y === null) return null;
  const buildingType = named(stavba["typStavby"]);
  const protection = [...list(parcela["zpusobyOchrany"]), ...list(stavba["zpusobyOchrany"])]
    .map(named)
    .filter((value): value is string => Boolean(value));
  return {
    address,
    parcel,
    cadastralArea,
    landType: named(parcela["druhPozemku"]),
    landUse: named(parcela["zpusobVyuziti"]),
    area: num(parcela["vymera"]),
    lv: num(obj(parcela["lv"])?.["cislo"]) ?? num(obj(stavba["lv"])?.["cislo"]),
    building: buildingType
      ? {
          type: buildingType,
          use: named(stavba["zpusobVyuziti"]),
          numbers: list(stavba["cislaDomovni"]).filter((n): n is number => typeof n === "number"),
        }
      : null,
    protection: [...new Set(protection)],
    seal: list(parcela["rizeniPlomby"]).length > 0 || list(stavba["rizeniPlomby"]).length > 0,
    point: { x, y },
    dataAsOf:
      text(obj(parcelaJson)?.["aktualnostDatK"]) ?? text(obj(stavbaJson)?.["aktualnostDatK"]),
  };
}

/** S-JTSK souřadnice na území Česka (obě záporné); chrání mapový endpoint před zneužitím. */
export function validPoint(x: number, y: number) {
  return x > -905_000 && x < -430_000 && y > -1_230_000 && y < -930_000;
}

/** Výřez katastrální mapy ČÚZK (veřejné WMS) se středem v definičním bodě parcely. */
export function cadastralMapUrl(x: number, y: number, width = 640, height = 420, metres = 80) {
  const half = (metres * height) / width;
  const bbox = [x - metres, y - half, x + metres, y + half].map((v) => v.toFixed(2)).join(",");
  return `https://services.cuzk.gov.cz/wms/wms.asp?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=KN&STYLES=&CRS=EPSG:5514&BBOX=${bbox}&WIDTH=${width}&HEIGHT=${height}&FORMAT=image/png`;
}

/** Shrnutí pro makléře do zprávy u poptávky – co už web o nemovitosti zjistil. */
export function resultSummary(r: ProverkaResult): string {
  return [
    `Prověrka z webu: ${r.address}`,
    `Parcela ${r.parcel}, k. ú. ${r.cadastralArea}${r.lv ? `, LV ${r.lv}` : ""}`,
    r.landType ? `Druh pozemku: ${r.landType}${r.area ? `, ${r.area} m²` : ""}` : "",
    r.building ? `Stavba: ${r.building.type}${r.building.use ? ` (${r.building.use})` : ""}` : "",
    r.protection.length ? `Ochrana: ${r.protection.join("; ")}` : "",
    `Plomba: ${r.seal ? "ANO – probíhá řízení" : "ne"}`,
  ]
    .filter(Boolean)
    .join("\n");
}
