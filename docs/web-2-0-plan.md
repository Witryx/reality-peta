# Web 2.0 – plán (audit z 9. 12. 2026)

Větev `web-2-0` z `main` (`c7821c4`). Nic se nepushuje ani nenasazuje.

## Co už v repu je (zadání to chtělo, stačí zachovat)

- Stav nabídky `upcoming` („Připravuji“) včetně adminu, `listUpcoming()` a sdíleného klíče.
- Tipařský pruh na úvodu (`ReferralStrip`) a stránka `/nabidka-spoluprace`.
- Prodáno 14 dní v hlavní nabídce (`isRecentSale`), štítek Novinka 14 dní (`isNewListing`).
- Atribuce (`attribution.ts`) u každého formuláře, Meta CAPI se souhlasem, vodoznak fotek.
- `robots.txt` blokuje AI crawlery, sitemap se generuje z databáze.
- `/kontakt.vcf` a QR kód (`public/kontakt-qr.svg`).

## Co se staví nově

| Oblast | Řešení | Kde |
|---|---|---|
| Vizuální jazyk „Půdorys“ | Tokeny a mřížka výkresu, `FloorPlan`, `Room`, `RoomPanel`, `SectionCut`, `DimensionLine` | `src/components/Blueprint.tsx`, `src/blueprint.css`, katalog `/design-2-0` |
| Služby | Půdorys 7 místností místo mřížky karet; proces prodeje s kótou | `/sluzby`, úvod |
| Prověrka z katastru | RÚIAN našeptávač, API KN na serveru s cache 24 h a stropem, mapa z WMS ČÚZK | `/proverka`, `src/server/proverka.server.ts` |
| Odhad 2.0 | Průvodce v krocích nad stejnými poli `leads` | `/odhad-ceny`, `/odhad-zdarma` |
| Kalkulačky | Hypotéka (detail nabídky), daň z prodeje (§ 4 ZDP) – čisté funkce + testy | `src/lib/calculators.ts` |
| Leady | Sloupce `intent` (prohlídka / informace) a `source` (`proverka`, `tipar`) | `database/schema.sql`, `leadSchema`, notifikace |
| Egypt | Mapa centra Hurghady s piny, půdorys „Co je v ceně“ | `/egypt` |
| SEO a bezpečnost | JSON-LD u nabídek, FAQ a drobečků, bezpečnostní hlavičky | `seo.ts`, `server.ts` |

## Rozhodnutí při stavbě

- **Žádná nová závislost.** Mapa je mřížka dlaždic spočítaná vlastní funkcí (Web Mercator), panel místnosti je stávající Radix Dialog, graf kalkulačky je prosté SVG. Leaflet ani jiná mapová knihovna není potřeba.
- **`kind` v `leads` zůstává** (`contact`, `valuation`, `property_inquiry`) – míří na něj Make a Meta. Nové zdroje jdou do nového sloupce `source`.
- **Mapy třetích stran** (OpenStreetMap, WMS ČÚZK) se načtou až po kliknutí návštěvníka, katastrální mapa jde přes vlastní server.
- **Délky fází prodeje** nemám ověřené – na webu je jen celková kóta „obvykle 2–6 měsíců při správné ceně“, u fází zůstává `[OVĚŘIT: …]`.

## Rizika

- Node 26 lokálně vs. `engines: 22.x` (Vercel staví na 22). Kód nepoužívá nic novějšího než Node 22.
- `npm run build` spouští migraci, pokud je nastavené `DATABASE_URL`. Lokálně se staví jen bez něj (`npm run build:dev` nebo `vite build`).
- Nové sloupce `leads.intent` a `leads.source` přidá migrace při prvním nasazení (idempotentní `ADD COLUMN IF NOT EXISTS`).
- API KN má limit 1000 volání denně; web si drží strop 900 a při vyčerpání přejde na ruční prověrku.
