import { describe, expect, it, vi } from "vitest";
import {
  buildResult,
  cadastralMapUrl,
  parseAddressCode,
  parseCandidate,
  parseSuggestions,
  resultSummary,
  validPoint,
} from "./proverka";
import { lookupProperty, type ProverkaDeps } from "@/server/proverka.server";

// Zkrácené skutečné odpovědi ČÚZK (9. 12. 2026), bez živého volání.
const suggest = {
  suggestions: [
    { text: "Hvězdova 1716/2b, Nusle, 14000 Praha 4", magicKey: "1_1188770", type: "AdresniMisto" },
    { text: "Hvězdova, Praha", magicKey: "4_1", type: "Ulice" },
  ],
};
const candidates = { candidates: [{ location: { x: 14.4361, y: 50.0504 } }] };
const layer = {
  features: [{ attributes: { kod: 27382800, adresa: "Hvězdova 1716/2b, Nusle, 14000 Praha 4" } }],
};
const stavba = {
  data: {
    typStavby: { kod: 1, nazev: "budova s číslem popisným" },
    cislaDomovni: [1716],
    lv: { cislo: 6635 },
    definicniBod: { x: -742315.43, y: -1047240.06 },
    zpusobVyuziti: { kod: 19, nazev: "jiná stavba" },
    zpusobyOchrany: [{ kod: 19, nazev: "památková zóna" }],
    parcely: [
      {
        id: 2094686101,
        druhCislovaniParcely: 2,
        kmenoveCisloParcely: 2860,
        poddeleniCislaParcely: 9,
        katastralniUzemi: { kod: 728161, nazev: "Nusle" },
      },
    ],
    rizeniPlomby: [] as unknown[],
  },
  aktualnostDatK: "2026-12-09T10:20:00",
};
const parcela = {
  data: {
    druhCislovaniParcely: 2,
    kmenoveCisloParcely: 2860,
    poddeleniCislaParcely: 9,
    katastralniUzemi: { kod: 728161, nazev: "Nusle" },
    vymera: 2028,
    lv: { cislo: 6635 },
    druhPozemku: { kod: 13, nazev: "zastavěná plocha a nádvoří" },
    definicniBod: { x: -742319.82, y: -1047243.25 },
    zpusobVyuziti: null,
    zpusobyOchrany: [{ kod: 19, nazev: "památková zóna" }],
    rizeniPlomby: [],
  },
  aktualnostDatK: "2026-12-09T10:20:00",
};

describe("parsování odpovědí ČÚZK", () => {
  it("z našeptávače nechá jen adresní místa", () => {
    expect(parseSuggestions(suggest)).toEqual([
      { text: "Hvězdova 1716/2b, Nusle, 14000 Praha 4", key: "1_1188770" },
    ]);
    expect(parseSuggestions(null)).toEqual([]);
    expect(parseSuggestions({ error: "x" })).toEqual([]);
  });
  it("čte polohu a kód adresního místa", () => {
    expect(parseCandidate(candidates)).toEqual({ lon: 14.4361, lat: 50.0504 });
    expect(parseCandidate({ candidates: [] })).toBeNull();
    expect(parseAddressCode(layer)?.code).toBe(27382800);
    expect(parseAddressCode({ features: [] })).toBeNull();
  });
  it("složí výsledek ze stavby a parcely", () => {
    const r = buildResult(stavba, parcela, "Hvězdova 1716/2b");
    expect(r).toMatchObject({
      parcel: "2860/9",
      cadastralArea: "Nusle",
      landType: "zastavěná plocha a nádvoří",
      area: 2028,
      lv: 6635,
      seal: false,
      protection: ["památková zóna"],
      building: { type: "budova s číslem popisným", use: "jiná stavba", numbers: [1716] },
      point: { x: -742319.82, y: -1047243.25 },
    });
    expect(resultSummary(r!)).toContain("Parcela 2860/9, k. ú. Nusle, LV 6635");
    expect(resultSummary(r!)).toContain("Plomba: ne");
  });
  it("pozná plombu a stavební parcelu, obejde se bez detailu parcely", () => {
    const sealed = structuredClone(stavba);
    sealed.data.rizeniPlomby = [{ id: 1 }];
    sealed.data.parcely[0]!.druhCislovaniParcely = 1;
    sealed.data.parcely[0]!.poddeleniCislaParcely = 0;
    const r = buildResult(sealed, null, "x");
    expect(r?.parcel).toBe("st. 2860");
    expect(r?.seal).toBe(true);
    expect(r?.area).toBeNull();
  });
  it("neúplnou odpověď odmítne místo vymýšlení údajů", () => {
    expect(buildResult({ data: {} }, null, "x")).toBeNull();
    expect(buildResult({ zpravy: ["chyba"] }, parcela, "x")).toBeNull();
  });
  it("mapu staví jen pro souřadnice v Česku", () => {
    expect(validPoint(-742319, -1047243)).toBe(true);
    expect(validPoint(14.4, 50.0)).toBe(false);
    expect(validPoint(Number.NaN, 0)).toBe(false);
    expect(cadastralMapUrl(-742319.82, -1047243.25)).toContain(
      "BBOX=-742399.82,-1047295.75,-742239.82,-1047190.75",
    );
  });
});

describe("prověrka – průběh a nouzový režim", () => {
  const respond = (routes: Record<string, { status?: number; body: unknown }>) =>
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const hit = Object.entries(routes).find(([part]) => url.includes(part));
      if (!hit) throw new Error(`nečekané volání ${url}`);
      return new Response(JSON.stringify(hit[1].body), { status: hit[1].status ?? 200 });
    }) as unknown as typeof fetch;
  const deps = (over: Partial<ProverkaDeps>): ProverkaDeps => ({
    fetch: respond({}),
    apiKey: "test",
    cacheGet: async () => null,
    cacheSet: async () => {},
    spend: async () => {},
    ...over,
  });
  const ok = {
    findAddressCandidates: { body: candidates },
    "MapServer/1/query": { body: layer },
    "Stavby/AdresniMisto/27382800": { body: stavba },
    "Parcely/2094686101": { body: parcela },
  };

  it("projde celou cestu, klíč posílá jen na API KN a výsledek uloží", async () => {
    const fetchMock = respond(ok);
    const cacheSet = vi.fn(async () => {});
    const spend = vi.fn(async () => {});
    const out = await lookupProperty(
      deps({ fetch: fetchMock, cacheSet, spend }),
      "1_1",
      "Hvězdova",
    );
    expect(out.ok && out.result.parcel).toBe("2860/9");
    expect(spend).toHaveBeenCalledTimes(2);
    expect(cacheSet).toHaveBeenCalledWith("kn:27382800", expect.objectContaining({ lv: 6635 }));
    for (const [url, init] of vi.mocked(fetchMock).mock.calls) {
      const sent = (init?.headers as Record<string, string> | undefined)?.["ApiKey"];
      expect(sent).toBe(String(url).includes("api-kn.cuzk.gov.cz") ? "test" : undefined);
    }
  });
  it("z cache nevolá API KN vůbec", async () => {
    const cached = buildResult(stavba, parcela, "x")!;
    const spend = vi.fn(async () => {});
    const out = await lookupProperty(
      deps({ fetch: respond(ok), cacheGet: async () => cached, spend }),
      "1_1",
      "Hvězdova",
    );
    expect(out).toEqual({ ok: true, result: cached });
    expect(spend).not.toHaveBeenCalled();
  });
  it("vyčerpaný denní limit, výpadek i chybějící klíč končí ruční prověrkou", async () => {
    const limit = await lookupProperty(
      deps({
        fetch: respond(ok),
        spend: async () => {
          throw new Error("limit");
        },
      }),
      "1_1",
      "Hvězdova",
    );
    expect(limit).toEqual({ ok: false, reason: "unavailable" });
    const down = await lookupProperty(
      deps({
        fetch: respond({ ...ok, "Stavby/AdresniMisto/27382800": { status: 503, body: {} } }),
      }),
      "1_1",
      "Hvězdova",
    );
    expect(down).toEqual({ ok: false, reason: "unavailable" });
    const noKey = await lookupProperty(deps({ fetch: respond(ok), apiKey: undefined }), "1_1", "H");
    expect(noKey).toEqual({ ok: false, reason: "unavailable" });
    const network = await lookupProperty(
      deps({
        fetch: (async () => {
          throw new Error("síť");
        }) as unknown as typeof fetch,
      }),
      "1_1",
      "H",
    );
    expect(network).toEqual({ ok: false, reason: "unavailable" });
  });
  it("adresu bez stavby v katastru označí jako nenalezenou", async () => {
    const out = await lookupProperty(
      deps({
        fetch: respond({ ...ok, "Stavby/AdresniMisto/27382800": { status: 404, body: {} } }),
      }),
      "1_1",
      "Hvězdova",
    );
    expect(out).toEqual({ ok: false, reason: "not_found" });
  });
});
