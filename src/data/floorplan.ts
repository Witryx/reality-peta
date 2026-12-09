/**
 * Místnosti interaktivních půdorysů. Texty jsou veřejné a editovatelné v administraci
 * (katalog je sbírá skript extract-site-copy). Geometrie je ve výkresu 720 × 440.
 */
export interface PlanRoom {
  id: string;
  /** Číslo kroku, např. „KROK 1“. Místnosti se řadí podle něj. */
  code: string;
  /** Krátký název služby – hlavní popisek ve výkresu. */
  name: string;
  /** Delší název služby – nadpis panelu. */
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
  furniture?: "hall" | "desk" | "bed" | "storage" | "kitchen" | "living" | "terrace" | "meter";
  /** Popisek zarovnaný vpravo (když levou stranu zabírají dveře). */
  align?: "right";
}

/** Stavební detaily výkresu: obvodová zeď, dveře, okna a vstup. */
export interface PlanDecor {
  /** Obrys plných obvodových zdí (bez terasy). */
  outline: string;
  /** Bod na zdi, směr zdi (h = vodorovná, v = svislá), flip = otevírání na druhou stranu, open = průchod bez křídla. */
  doors: { x: number; y: number; wall: "h" | "v"; flip?: boolean; open?: boolean }[];
  windows: { x: number; y: number; len: number; wall: "h" | "v" }[];
  /** Vstupní dveře: dole (x) nebo v levé zdi (y). */
  entry: { x: number } | { y: number };
  /** Místnosti bez vlastní služby (koupelna, WC) – jen dokreslují skutečný byt. */
  extras: {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    fixture: "bath" | "wc" | "bathwc";
  }[];
}

// Id místností jsou jen klíče obsahu; kroky jdou bytem dokola od vstupu (zařízení je kulisa).
export const serviceRooms: PlanRoom[] = [
  {
    id: "vstup",
    furniture: "hall",
    code: "KROK 1",
    name: "První hovor",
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
    y: 190,
    w: 380,
    h: 100,
    align: "right",
  },
  {
    id: "pracovna",
    furniture: "desk",
    code: "KROK 2",
    name: "Ocenění",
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
    h: 170,
  },
  {
    id: "loznice",
    furniture: "storage",
    code: "KROK 6",
    name: "Právní servis",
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
    x: 200,
    y: 290,
    w: 200,
    h: 130,
  },
  {
    id: "komora",
    furniture: "living",
    code: "KROK 5",
    name: "Financování a daně",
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
    x: 400,
    y: 190,
    w: 300,
    h: 230,
  },
  {
    id: "kuchyne",
    furniture: "bed",
    code: "KROK 3",
    name: "Foto a inzerce",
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
    x: 220,
    y: 20,
    w: 210,
    h: 170,
  },
  {
    id: "obyvak",
    furniture: "kitchen",
    code: "KROK 4",
    name: "Prohlídky",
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
    x: 430,
    y: 20,
    w: 150,
    h: 170,
  },
  {
    id: "balkon",
    furniture: "terrace",
    code: "KROK 7",
    name: "Předání klíčů",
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
    x: 580,
    y: 20,
    w: 120,
    h: 170,
    outdoor: true,
  },
];

/** Egypt: co je v ceně bytu v Hurghadě. */
export const egyptRooms: PlanRoom[] = [
  {
    id: "zarizeni",
    furniture: "living",
    code: "V CENĚ 1",
    name: "Zařízený byt",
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
    h: 210,
  },
  {
    id: "energie",
    furniture: "meter",
    code: "V CENĚ 4",
    name: "Energie a internet",
    title: "Převod energií, vody a internetu",
    worry: "Nevím, jak se v Egyptě přepisují služby.",
    text: "Převod elektřiny, vody a internetu vyřídíme za Vás na místě.",
    items: ["Převod elektřiny", "Převod vody", "Zřízení nebo převod internetu"],
    risk: "Nemusíte na úřady v cizí zemi a v cizím jazyce.",
    cta: { label: "Zeptat se na postup", to: "/kontakt" },
    x: 20,
    y: 230,
    w: 230,
    h: 190,
  },
  {
    id: "sprava",
    furniture: "bed",
    code: "V CENĚ 2",
    name: "Správa a úklid",
    title: "Správa a úklid v nepřítomnosti",
    worry: "Kdo se o byt postará, když tam nebudu?",
    text: "Když jste v Česku, o byt se na místě staráme. Před Vaším příjezdem je uklizeno.",
    items: ["Pravidelná kontrola bytu", "Úklid před příjezdem", "Česky mluvící kontakt na místě"],
    risk: "Byt nezůstane měsíce bez dozoru.",
    cta: { label: "Zeptat se na správu", to: "/kontakt" },
    x: 400,
    y: 20,
    w: 300,
    h: 210,
  },
  {
    id: "pravo",
    furniture: "hall",
    code: "V CENĚ 3",
    name: "Právní servis",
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
    x: 250,
    y: 230,
    w: 250,
    h: 190,
  },
];

export const serviceDecor: PlanDecor = {
  // Byt 3+kk: balkon vpravo nahoře leží mimo obvodovou zeď.
  outline: "M20 20H580V190H700V420H20Z",
  // Dveře jsou mimo popisky místností (ty sedí vlevo dole a vlevo nahoře).
  doors: [
    { x: 20, y: 224, wall: "v" },
    { x: 170, y: 190, wall: "h" },
    { x: 350, y: 190, wall: "h" },
    { x: 70, y: 290, wall: "h", flip: true },
    { x: 153, y: 290, wall: "h", flip: true },
    { x: 340, y: 290, wall: "h", flip: true },
    { x: 400, y: 206, wall: "v", open: true },
    { x: 500, y: 190, wall: "h", open: true },
    { x: 620, y: 190, wall: "h", flip: true },
  ],
  windows: [
    { x: 70, y: 20, len: 90, wall: "h" },
    { x: 20, y: 70, len: 70, wall: "v" },
    { x: 280, y: 20, len: 90, wall: "h" },
    { x: 470, y: 20, len: 70, wall: "h" },
    { x: 700, y: 250, len: 110, wall: "v" },
    { x: 480, y: 420, len: 140, wall: "h" },
    { x: 20, y: 335, len: 50, wall: "v" },
  ],
  entry: { y: 241 },
  extras: [
    { x: 20, y: 290, w: 120, h: 130, label: "KOUPELNA", fixture: "bath" },
    { x: 140, y: 290, w: 60, h: 130, label: "WC", fixture: "wc" },
  ],
};

export const egyptDecor: PlanDecor = {
  outline: "M20 20H700V420H20Z",
  doors: [
    { x: 430, y: 420, wall: "h" },
    { x: 270, y: 230, wall: "h" },
    { x: 450, y: 230, wall: "h", flip: true },
    { x: 250, y: 330, wall: "v", flip: true },
    { x: 500, y: 300, wall: "v" },
  ],
  windows: [
    { x: 80, y: 20, len: 200, wall: "h" },
    { x: 20, y: 80, len: 100, wall: "v" },
    { x: 480, y: 20, len: 120, wall: "h" },
    { x: 700, y: 80, len: 90, wall: "v" },
    { x: 700, y: 300, len: 50, wall: "v" },
  ],
  entry: { x: 447 },
  extras: [{ x: 500, y: 230, w: 200, h: 190, label: "KOUPELNA A WC", fixture: "bathwc" }],
};

// Pořadí v seznamu (mobil) podle čísel místností.
egyptRooms.sort((a, b) => a.code.localeCompare(b.code));
serviceRooms.sort((a, b) => a.code.localeCompare(b.code));
