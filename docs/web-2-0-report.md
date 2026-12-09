# Web 2.0 – report (9. 12. 2026)

Větev `web-2-0`, nic není pushnuté ani nasazené. Produkční databáze ani `origin` (Witryx) nebyly dotčené.

## Co je hotové

| Oblast | Stav |
|---|---|
| **Půdorys** – interaktivní výkres služeb (úvod, Služby) | Skutečný byt 3+kk: předsíň se vstupem, koupelna, WC, komora, pracovna, ložnice, kuchyň otevřená do obýváku, balkon. Výkres se při příchodu nakreslí, dveře se otevřou, zařízení se rozsvítí; při najetí se místnost zvýrazní. Volitelný zvuk (vypnutý, dokud ho návštěvník nezapne). Mobil a bez JavaScriptu: rozbalovací seznam místností. |
| **Prověrka nemovitosti** `/proverka` + blok na úvodu | Našeptávač adres RÚIAN, parcela a katastrální území z API KN, katastrální mapa ČÚZK, 24h cache, limity na IP i den, při výpadku „Prověřím ručně“. Celý výstup po zadání kontaktu (lead `proverka`). |
| **Odhad 2.0** `/odhad-ceny` + úvod | Průvodce v 5 krocích (adresa → typ → dispozice a plocha → stav → kontakt), rozpracovaný stav se pamatuje, žádná automatická cena. Pole pro Make/Meta beze změny názvů. |
| **Kalkulačky** | Hypotéka na detailu nabídky (úrok zadává návštěvník, výchozí je označen „příklad, ne nabídka“). Orientační daň z prodeje ve Službách (jen tři výsledky + odkaz na § 4). |
| **Leady** | Volba „Chci prohlídku nebo hovor“ / „Stačí mi informace“ na každém formuláři; prohlídky nahoře v e-mailu i adminu; zdroj `proverka` / `tipar` / `odhad`; Meta `Schedule` a `ViewContent`. |
| **Egypt** | Mapa centra Hurghady (OpenStreetMap až po kliknutí) s piny bytů, půdorys „Co je v ceně“. |
| **SEO a bezpečnost** | FAQPage a drobečky ve strukturovaných datech, `/proverka` v sitemapě, bezpečnostní hlavičky ve `vercel.json`. |
| **Administrace** | 837 textů v editoru (přibylo cca 210), nové leady s přáním a zdrojem. |

Už existovalo a zůstává: „Připravuji pro Vás“, „Pomoc s koupí“, tipařský pruh, pravidlo 14 dní pro Novinku a Prodáno, na mobilu v patičce „Uložit kontakt“, QR jen na počítači, blokace AI robotů v `robots.txt`, ceny Egypta v Kč + EUR zaokrouhleně nahoru.

## Úpravy po Tvé kontrole (9. 12. odpoledne)

- **Půdorys se čte jako kroky 1–7**, ne jako hádanka: velkým písmem je služba, číslo kroku jde bytem popořadě od vstupu. Zařízení místností je jen kulisa.
- **Úvod je kratší**: místo celého půdorysu jen pruh „Celý prodej v sedmi krocích“ s odkazem na Služby. Prověrka má pole pro adresu přímo na úvodu.
- Když není žádná aktivní nabídka, úvod to řekne větou místo prázdné sekce.
- Mobilní úvod: třetí údaj („Právník a finance“) se už neuřezává.
- Služby, Nabídka, Reference a Kontakt mají hlavní nadpis (h1).
- **Nová stránka `/dan-z-prodeje`** s testem daně (ve Službách zůstal jen odkaz). Je v sitemapě.
- Stránka Prověrky má navíc tři důvody, proč prověřovat před prodejem.
- Egypt: mapa je hned u nabídky bytů, půdorys „Co je v ceně“ nahradil čtyři karty v „Proč se mnou“.

## Ověření

- `npx tsc --noEmit`: 0 chyb (výchozí stav měl 10).
- `npx vitest run`: 147 prošlo, 4 padají – **stejné 4 jako na `main` před mými změnami** (`ConsentEmbed.test.tsx` – localStorage pod Node 26; `admin/WebsiteEditor.test.tsx` – 3× timeout).
- `npx eslint .`: 27 chyb / 13 varování, vše ve starých souborech (výchozí stav 30 / 12); v novém kódu jedno neškodné varování.
- `npm run build:dev`: projde (lokálně, bez migrace a bez produkční databáze).
- V prohlížeči (1440 a 375 px): půdorysy, panel místnosti, zvuk, mapa Egypta, prověrka (našeptávač → výsledek → mapa), průvodce odhadem až po odeslání, formulář tipaře. Oba testovací leady se uložily do lokální databáze (HTTP 201).
- Meta pixel se před souhlasem nenačítá. Viz rozhodnutí č. 3 ke Google tagu.
- Omezený pohyb: snímky níže jsou pořízené se zapnutým „reduced motion“ – výkres je rovnou hotový.

**Neověřeno:** Lighthouse (nemám ho nainstalovaný a nový balík bez Tvého OK nestahuji – příkaz: `npx lighthouse http://localhost:3000 --form-factor=mobile --view`), šířka 768 px, čtečka obrazovky, kalkulačka hypotéky na skutečné nabídce (lokální databáze nemá žádné nabídky), bezpečnostní hlavičky (platí až na Vercelu), piny na mapě Egypta (lokálně nemá žádný byt souřadnice).

## Snímky

`docs/web-2-0-screenshots/`: `uvod-desktop.png`, `uvod-mobil.png`, `sluzby-desktop.png`, `sluzby-mobil.png`, `proverka-desktop.png`, `odhad-desktop.png`, `egypt-desktop.png`.

## Nové závislosti

Žádné. Mapa Egypta je devět dlaždic s vlastním výpočtem, grafy jsou čisté SVG, zvuk se syntetizuje v prohlížeči.

## Nové proměnné prostředí (Vercel → Settings → Environment Variables)

| Proměnná | K čemu | Poznámka |
|---|---|---|
| `CUZK_API_KEY` | Prověrka (API KN) | Bez ní prověrka nabídne jen ruční prověření. Klíč platí do 6. 6. 2027. |
| `TRUST_PROXY=1` | Limity podle IP návštěvníka | Ověřit, že už na produkci je. Bez ní se limit počítá pro všechny dohromady. |

Databáze: migrace přidá sloupce `leads.intent`, `leads.source` a tabulku `api_cache` (jen přidává, nic nemaže). Spustí se sama při produkčním buildu na Vercelu.

## Seznam [OVĚŘIT]

1. Texty všech místností půdorysu (služby i Egypt) – nové, potřebují Tvé schválení. Přiřazení služeb k místnostem: Předsíň = první hovor a prověrka, Pracovna = ocenění, Ložnice = právní servis, Komora = financování a daně, Kuchyně = foto a inzerce, Obývací pokoj = prohlídky, Balkon = kupní smlouva a předání.
2. Texty kalkulaček, průvodce odhadem, prověrky a sekcí Egypta – nové.
3. Hypotéka: výchozí hodnoty 5 % p. a., 20 % vlastních zdrojů, 30 let jsou příklad, ne tržní údaj.
4. Daň z prodeje: ověřeno ve znění § 4 odst. 1 písm. a), b) a § 4b zákona č. 586/1992 Sb. (zakonyprolidi.cz, znění účinné do 31. 12. 2026) a čl. IV zákona č. 386/2020 Sb. (5 let pro nabytí před 2021). Od 1. 1. 2027 znovu zkontrolovat znění. Dotazník zjednodušuje pojem „jednotka bez nebytového prostoru“ na „rodinný dům nebo byt, ve kterém bydlíte“.
5. Nápověda „Přímá řada jsou rodiče, prarodiče, děti a vnoučata“ – obecná znalost, bez citace.
6. Délky jednotlivých fází prodeje v „cestě bytem“ (celek 2–6 měsíců je Tvůj údaj).
7. Egypt: „Každý z nich jsem osobně prošel“, „Česky mluvící kontakt na místě“, „Právní servis v ceně bytu“ – potvrď, že platí pro každý nabízený byt.
8. Střed mapy Hurghady (27,21 N; 33,84 E) – jen výřez mapy; piny se berou ze souřadnic v adminu.
9. Zástavy a věcná břemena veřejné API zdarma nevrací – prověrka říká, že je ověříš ručně.

## Rozhodnutí pro Tebe (max. 5)

1. **Schválit texty** (body 1 a 2 výše) – bez toho nepouštět ven.
2. **CSP hlavička**: přísná pravidla pro skripty jsou zatím jen v režimu hlášení (Report-Only), aby na produkci nerozbila Meta a Google. Zapnout naostro až po kontrole na Vercelu?
3. **Google tag se načítá už před souhlasem** (v režimu „consent mode – denied“, tak to bylo i dřív). Nechat, nebo načítat až po souhlasu jako Meta pixel?
4. **Levý sloupec odhadu** říká „Ozvu se Vám ještě týž den“, po odeslání je „do 24 hodin v pracovní dny“. Sjednotit na 24 hodin?
5. **Grafika celého webu**: předělaný je půdorys, průvodce, prověrka a Egypt. Ostatní stránky (O mně, Reference, Nabídka, Kontakt) mají původní vzhled – chceš je projít stejným stylem v dalším kole?

## Spuštění u Tebe

```
cd C:\Users\Párek\reality-peta
npm run dev
```

Pak http://localhost:3000 (prověrka potřebuje `CUZK_API_KEY` v proměnných Windows – na Párku je).
