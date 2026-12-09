/**
 * Místnosti interaktivních půdorysů. Texty jsou veřejné a editovatelné v administraci
 * (katalog je sbírá skript extract-site-copy). Geometrie je ve výkresu 720 × 440.
 */
export interface PlanRoom {
  id: string;
  /** Technický popisek jako na výkresu, např. „01 / VSTUP“. */
  code: string;
  name: string;
  title: string;
  /** Obava klienta, kterou místnost řeší. */
  worry: string;
  text: string;
  /** Co pro Vás udělám – nejvýše čtyři body. */
  items: string[];
  /** Jedna věta: jaké riziko tím mizí. */
  risk: string;
  cta: { label: string; to: "/odhad-ceny" | "/proverka" | "/kontakt" | "/egypt" };
  x: number;
  y: number;
  w: number;
  h: number;
  /** Venkovní část (terasa) se kreslí čárkovaně. */
  outdoor?: boolean;
  /** Zařízení nakreslené tenkou linkou. */
  furniture?: "hall" | "desk" | "shelves" | "safe" | "studio" | "living" | "terrace" | "meter";
}

/** Stavební detaily výkresu: obvodová zeď, dveře, okna a vstup. */
export interface PlanDecor {
  /** Obrys plných obvodových zdí (bez terasy). */
  outline: string;
  /** Bod na zdi, směr zdi (h = vodorovná, v = svislá), flip = otevírání na druhou stranu, open = průchod bez křídla. */
  doors: { x: number; y: number; wall: "h" | "v"; flip?: boolean; open?: boolean }[];
  windows: { x: number; y: number; len: number; wall: "h" | "v" }[];
  entry: { x: number };
}

export const serviceRooms: PlanRoom[] = [
  {
    id: "vstup",
    furniture: "hall",
    code: "01 / VSTUP",
    name: "Vstupní hala",
    title: "První hovor a prověrka nemovitosti",
    worry: "Nevím, kde začít.",
    text: "Začneme krátkým hovorem. Řeknete mi, co řešíte, a já si nemovitost prověřím dřív, než cokoli navrhnu.",
    items: [
      "Projdu zápis v katastru nemovitostí",
      "Ověřím územní plán obce",
      "Zjistím stav domu u SVJ nebo družstva",
      "Navrhnu postup a časový plán",
    ],
    risk: "Překvapení v katastru se ukáže na začátku, ne před podpisem smlouvy.",
    cta: { label: "Prověřit nemovitost", to: "/proverka" },
    x: 20,
    y: 220,
    w: 160,
    h: 200,
  },
  {
    id: "pracovna",
    furniture: "desk",
    code: "02 / PRACOVNA",
    name: "Pracovna",
    title: "Ocenění a strategie ceny",
    worry: "Bojím se, že prodám levně.",
    text: "Cenu stavím na skutečných prodejích v okolí, ne na cenách z inzerátů. Dostanete číslo i jeho zdůvodnění.",
    items: [
      "Porovnám skutečně prodané nemovitosti v okolí",
      "Vysvětlím, co cenu zvedá a co ji sráží",
      "Navrhnu startovní cenu a další kroky",
      "Spočítám i variantu pronájmu, pokud dává smysl",
    ],
    risk: "Neprodáte pod cenou a nabídka na trhu zbytečně nezestárne.",
    cta: { label: "Zjistit reálnou cenu", to: "/odhad-ceny" },
    x: 20,
    y: 20,
    w: 200,
    h: 200,
  },
  {
    id: "knihovna",
    furniture: "shelves",
    code: "03 / KNIHOVNA",
    name: "Knihovna",
    title: "Právní servis",
    worry: "Bojím se podvodu a chyb ve smlouvách.",
    text: "Smlouvy připravuje advokát a peníze jdou přes úschovu. Řeším i dědictví, spoluvlastnické podíly a exekuce.",
    items: [
      "Smlouvy od advokáta, srozumitelně vysvětlené",
      "Úschova kupní ceny",
      "Postup při dědictví a spoluvlastnictví",
      "Řešení zástav a exekucí před prodejem",
    ],
    risk: "Peníze se uvolní až ve chvíli, kdy je převod bezpečně hotový.",
    cta: { label: "Probrat Vaši situaci", to: "/kontakt" },
    x: 220,
    y: 20,
    w: 200,
    h: 200,
  },
  {
    id: "trezor",
    furniture: "safe",
    code: "04 / TREZOR",
    name: "Trezor",
    title: "Financování a daně",
    worry: "Kupující nedostane hypotéku. Nevím, jestli budu danit.",
    text: "Financování kupujícího si ověřím dřív, než nemovitost zarezervuji. K daním Vás propojím s daňovým poradcem.",
    items: [
      "Ověření financování kupujícího",
      "Spolupráce s hypotečním specialistou",
      "Konzultace s daňovým poradcem",
    ],
    risk: "Rezervace nespadne kvůli hypotéce, o které se dalo vědět předem.",
    cta: { label: "Probrat financování", to: "/kontakt" },
    x: 420,
    y: 20,
    w: 120,
    h: 200,
  },
  {
    id: "atelier",
    furniture: "studio",
    code: "05 / ATELIÉR",
    name: "Ateliér",
    title: "Foto, video a inzerce",
    worry: "Moje nemovitost se ztratí mezi ostatními.",
    text: "Nemovitost ukážu pravdivě a v dobrém světle. Nabídku dostanu k lidem, kteří takové bydlení opravdu hledají.",
    items: [
      "Profesionální fotografie a video",
      "Text inzerátu psaný pro Vaši nemovitost",
      "Inzerce na realitních portálech",
      "Cílená reklama na sociálních sítích",
    ],
    risk: "Nabídku uvidí správní zájemci hned v prvních dnech.",
    cta: { label: "Probrat prezentaci", to: "/kontakt" },
    x: 540,
    y: 20,
    w: 160,
    h: 200,
  },
  {
    id: "obyvak",
    furniture: "living",
    code: "06 / OBÝVÁK",
    name: "Obývací pokoj",
    title: "Prohlídky a vyjednávání",
    worry: "Nechci cizí lidi bez kontroly.",
    text: "Zájemce si předem ověřím a prohlídky vedu osobně. O ceně a podmínkách jednám za Vás.",
    items: [
      "Ověření zájemců před prohlídkou",
      "Prohlídky vedu osobně",
      "Vyjednávání ceny a podmínek",
      "Pravidelné zprávy o průběhu prodeje",
    ],
    risk: "Domů Vám přijdou jen lidé, kteří o koupi opravdu uvažují.",
    cta: { label: "Domluvit první hovor", to: "/kontakt" },
    x: 180,
    y: 220,
    w: 320,
    h: 200,
  },
  {
    id: "terasa",
    furniture: "terrace",
    code: "07 / TERASA",
    name: "Terasa",
    title: "Kupní smlouva a předání",
    worry: "Co když se to na konci pokazí?",
    text: "Dotáhnu podpis kupní smlouvy, zápis v katastru i předání. Jsem u toho až do posledního klíče.",
    items: [
      "Podpis kupní smlouvy a návrh na vklad",
      "Předávací protokol se stavy měřidel",
      "Přepis energií a služeb",
    ],
    risk: "Nezůstanou po Vás nedoplatky ani nejasnosti kolem předání.",
    cta: { label: "Domluvit první hovor", to: "/kontakt" },
    x: 500,
    y: 220,
    w: 200,
    h: 200,
    outdoor: true,
  },
];

/** Egypt: co je v ceně bytu v Hurghadě. */
export const egyptRooms: PlanRoom[] = [
  {
    id: "zarizeni",
    furniture: "living",
    code: "01 / POKOJ",
    name: "Obývací pokoj",
    title: "Plně zařízený byt",
    worry: "Nechci na dálku vybavovat byt.",
    text: "Byt přebíráte zařízený a připravený k bydlení. V každém bytě, který nabízím, jsem osobně byl.",
    items: [
      "Nábytek a vybavení v ceně",
      "Byt připravený k nastěhování",
      "Osobní znalost každého bytu",
    ],
    risk: "Nekupujete byt jen podle fotografií.",
    cta: { label: "Zeptat se na byt", to: "/kontakt" },
    x: 20,
    y: 20,
    w: 380,
    h: 240,
  },
  {
    id: "energie",
    furniture: "meter",
    code: "02 / TECHNIKA",
    name: "Technická místnost",
    title: "Převod energií, vody a internetu",
    worry: "Nevím, jak se v Egyptě přepisují služby.",
    text: "Převod elektřiny, vody a internetu vyřídíme za Vás na místě.",
    items: ["Převod elektřiny", "Převod vody", "Zřízení nebo převod internetu"],
    risk: "Nemusíte na úřady v cizí zemi a v cizím jazyce.",
    cta: { label: "Zeptat se na postup", to: "/kontakt" },
    x: 400,
    y: 20,
    w: 300,
    h: 140,
  },
  {
    id: "sprava",
    furniture: "hall",
    code: "03 / PŘEDSÍŇ",
    name: "Předsíň",
    title: "Správa a úklid v nepřítomnosti",
    worry: "Kdo se o byt postará, když tam nebudu?",
    text: "Když jste v Česku, o byt se na místě staráme. Před Vaším příjezdem je uklizeno.",
    items: ["Pravidelná kontrola bytu", "Úklid před příjezdem", "Česky mluvící kontakt na místě"],
    risk: "Byt nezůstane měsíce bez dozoru.",
    cta: { label: "Zeptat se na správu", to: "/kontakt" },
    x: 400,
    y: 160,
    w: 300,
    h: 260,
  },
  {
    id: "pravo",
    furniture: "desk",
    code: "04 / PRACOVNA",
    name: "Pracovna",
    title: "Právní servis v ceně",
    worry: "Nerozumím egyptským smlouvám.",
    text: "Koupi provází egyptský právník, kterého osobně znám. Smlouvy Vám vysvětlím česky.",
    items: [
      "Právní servis v ceně bytu",
      "Kupní smlouva s egyptským právníkem",
      "Vysvětlení každého kroku česky",
    ],
    risk: "Podepisujete jen to, čemu rozumíte.",
    cta: { label: "Zeptat se na koupi", to: "/kontakt" },
    x: 20,
    y: 260,
    w: 380,
    h: 160,
  },
];

export const serviceDecor: PlanDecor = {
  outline: "M20 20H700V220H500V420H20Z",
  // Dveře jsou mimo popisky místností (ty sedí vlevo dole a vlevo nahoře).
  doors: [
    { x: 118, y: 420, wall: "h", flip: true },
    { x: 126, y: 220, wall: "h", flip: true },
    { x: 180, y: 262, wall: "v" },
    { x: 372, y: 220, wall: "h", flip: true },
    { x: 452, y: 220, wall: "h", flip: true },
    { x: 640, y: 220, wall: "h", flip: true },
    { x: 500, y: 262, wall: "v", open: true },
  ],
  windows: [
    { x: 80, y: 20, len: 80, wall: "h" },
    { x: 280, y: 20, len: 80, wall: "h" },
    { x: 580, y: 20, len: 80, wall: "h" },
    { x: 20, y: 70, len: 80, wall: "v" },
    { x: 290, y: 420, len: 150, wall: "h" },
  ],
  entry: { x: 96 },
};

export const egyptDecor: PlanDecor = {
  outline: "M20 20H700V420H20Z",
  doors: [
    { x: 583, y: 420, wall: "h" },
    { x: 400, y: 200, wall: "v", flip: true },
    { x: 400, y: 70, wall: "v" },
    { x: 300, y: 260, wall: "h", flip: true },
  ],
  windows: [
    { x: 80, y: 20, len: 200, wall: "h" },
    { x: 20, y: 90, len: 100, wall: "v" },
    { x: 20, y: 300, len: 80, wall: "v" },
    { x: 700, y: 60, len: 60, wall: "v" },
  ],
  entry: { x: 600 },
};
