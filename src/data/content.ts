/** Obsah sekcí – připraven pro pozdější správu v administraci. */
export const services = [
  {
    slug: "prodej",
    title: "Prodej nemovitosti",
    text: "Od reálné ceny až po předání klíčů. Srozumitelně, osobně a bez zbytečného tlaku.",
    detail:
      "Společně stanovíme cenu, časový plán a způsob prezentace. Postarám se o zájemce, vyjednávání a koordinaci smluv i předání.",
  },
  {
    slug: "odhad",
    label: "Odhad ceny nemovitosti",
    title: "Odhad ceny",
    text: "Tržní odhad podle skutečných prodejů v okolí. Vyberte, k čemu ho potřebujete.",
  },
  {
    slug: "koupe",
    title: "Koupě",
    text: "Domov, který vám bude sedět. Pomohu s výběrem, prověřením i vyjednáváním.",
    detail:
      "Probereme vaše potřeby a rozpočet, projdeme dostupné možnosti i rizika. Rozhodnutí zůstává vždy na vás, bez tlaku na rychlou koupi.",
  },
  {
    slug: "pronajem",
    title: "Pronájem",
    text: "Spolehlivý nájemník, jasná smlouva a klidnější správa vašeho majetku.",
    detail:
      "Připravím nabídku, koordinuji prohlídky a pomohu prověřit zájemce. Ve spolupráci s právníkem zajistíme smlouvu a předávací protokol.",
  },
  {
    slug: "odhad",
    title: "Využití majetku",
    text: "Pronajmout, prodat, nebo nechat? Spočítáme, co se Vám vyplatí.",
    detail:
      "Odhad vychází ze skutečných prodejů v konkrétní lokalitě. Probereme prodej, pronájem i další využití majetku, včetně nákladů a rizik, bez slibů zaručeného zhodnocení.",
  },
  {
    slug: "homestaging",
    title: "Prezentace a marketing",
    text: "Fotografie, video a promyšlená příprava. Nemovitost ukážeme pravdivě a kvalitně.",
    detail:
      "Navrhnu úpravy, které mají smysl. Kvalitní fotografie, virtuální prohlídka a cílená prezentace pomohou oslovit relevantní zájemce.",
  },
  {
    slug: "pravni-hypoteka",
    title: "Právní a hypoteční servis",
    text: "Odborníci, jasné smlouvy a bezpečný postup při zásadním životním rozhodnutí.",
    detail:
      "Ve spolupráci s advokáty a hypotečními specialisty projdeme financování, úschovu i převod. Podmínky a související náklady si vysvětlíme předem.",
  },
];

export const processSteps = [
  {
    title: "Nezávazná schůzka",
    text: "Poznáme se, prohlédnu nemovitost a probereme vaše představy i časový plán.",
  },
  {
    title: "Cena a strategie",
    text: "Připravím analýzu trhu a navrhnu cenu i způsob prodeje, který dává smysl.",
    note: "Někdy vyjde lépe prodat za reálnou cenu, mít peníze v ruce a koupit to, co chcete, než měsíce čekat na vysněnou částku. Spočítáme Vám obě varianty a rozhodnete se sám.",
  },
  {
    title: "Příprava a prezentace",
    text: "Homestaging, fotografie, video a texty. Nemovitost ukážeme v nejlepším světle.",
  },
  {
    title: "Prohlídky a vyjednávání",
    text: "Prověřím zájemce, vedu prohlídky a vyjednám nejlepší podmínky.",
  },
  {
    title: "Smlouvy a předání",
    text: "Právní servis, úschova kupní ceny, převod na katastru a předání klíčů.",
  },
];

/**
 * Skutečné reference klientů z Google profilu „Petr Pavlát - reality“ (texty beze změn, jen
 * u dlouhých souvislý výběr). Jména zkrácena na iniciálu příjmení. `kind: "case"` je karta
 * „Z praxe“ – vlastní slova makléře, ne recenze.
 */
type Review = { name: string; context: string; text: string; isDemo: false };
type CaseCard = {
  kind: "case";
  name?: string;
  title: string;
  context: string;
  text: string;
  isDemo: false;
};
export const testimonials: (Review | CaseCard)[] = [
  {
    name: "Dan K.",
    context: "Koupě bytu pro rodinu",
    text: "Pan Pavlát jedná rychle, dovedl značně stlačit prodejní cenu, a tak jsme díky němu nakonec koupili byt v lepší lokalitě, než jsme původně zamýšleli.",
    isDemo: false,
  },
  {
    name: "Qido K.",
    context: "Prodej bytu za 14 dní",
    text: "Kvalitní pomoc s prodejem a řešením všech náležitostí spojených s prodejem nemovitosti, rychlé a férové jednání, mohu vřele doporučit. Prodávat sám a nervovat se s tím za to určitě nestojí.",
    isDemo: false,
  },
  {
    name: "Vera A.",
    context: "Koupě nemovitosti v zahraničí",
    text: "Během pár dnů našel naši vysněnou nemovitost v zahraničí a zajistil veškerý právní předpis. Děkujeme za profesionální přístup.",
    isDemo: false,
  },
  {
    name: "Aleš P.",
    context: "Recenze na Googlu",
    text: "Pan Pavlát je velmi milý, pečlivý a ochotný člověk, se kterým se nám dobře komunikovalo. Vždy nás vyslechl a vyhověl nám v tom, co jsme potřebovali. Včas a dopodrobna nás informoval o všech záležitostech.",
    isDemo: false,
  },
  {
    name: "Martin F.",
    context: "Právně složitější prodej",
    text: "Dokončili jsme prodej s p. Pavlátem. Tím, že se jednalo o právně i administrativně složitější obchod, bych chtěl dát pozitivní recenzi, že vše dopadlo dobře. Děkuji.",
    isDemo: false,
  },
  {
    name: "Miloš S.",
    context: "Koupě nemovitosti v zahraničí",
    text: "Se službami jsem byl velmi spokojen, hlavně byl zajištěn kompletní servis při koupi nemovitosti v zahraničí + nadstandardní služby. S čímkoli jsme se na něj obrátili, okamžitě byla zajištěna pomoc.",
    isDemo: false,
  },
  {
    name: "Jaroslava K.",
    context: "Prodej části domu",
    text: "Jsem velice spokojená s panem Pavlátem při prodeji části domu. Přes veškeré překážky s vlastníky domu má trpělivost. Moc mu za spolupráci děkuji.",
    isDemo: false,
  },
  {
    kind: "case",
    title: "Spoluvlastnický podíl: férově a doložitelně",
    context: "Prodej spoluvlastnického podílu",
    text: "Podíl vždy nejdřív nabídnu k odkupu ostatním spoluvlastníkům, i s potřebnými podklady. Každý krok mám písemně zdokumentovaný. Ne vždy se všichni dohodnou – i tehdy ale můj klient může podíl prodat a postup zůstává korektní.",
    isDemo: false,
  },
  {
    name: "Denisa H.",
    context: "Recenze na Googlu",
    text: "Velmi oceňuji jeho přístup, který byl nejen odborný, ale také osobní. Bylo vidět, že mu záleží na spokojenosti klienta a že jeho práce není jen o uzavření obchodu, ale o vytvoření dlouhodobé spokojenosti.",
    isDemo: false,
  },
  {
    name: "Tomáš S.",
    context: "Prodej nemovitosti",
    text: "S panem Pavlátem mám za stranu prodávající jen velmi pozitivní zkušenost. Celý prodej proběhl rychle a bez komplikací. Přístup pana Pavláta je profesionální a jeho služby doporučuji.",
    isDemo: false,
  },
  {
    name: "Linda",
    context: "Recenze na Googlu",
    text: "Se vším nám trpělivě pomáhal, vše srozumitelně vysvětlil a vždy byl připraven poradit. Oceňujeme jeho profesionální, vstřícný a chápavý přístup.",
    isDemo: false,
  },
  {
    name: "Erika N.",
    context: "Pomoc i s rekonstrukcí",
    text: "Pan Pavlát byl moc ochotný, sehnal mi firmu na rekonstrukci nemovitosti. Celou dobu trvání rekonstrukce pečlivě dohlížel, aby rekonstrukce proběhla v pořádku.",
    isDemo: false,
  },
  {
    name: "Jan J.",
    context: "Recenze na Googlu",
    text: "Skvělý přístup, velké nasazení, dobrá komunikace s druhou stranou, umí i slevy, to se vždycky hodí. Jistota a spolehlivost.",
    isDemo: false,
  },
  {
    name: "Kateřina B.",
    context: "Recenze na Googlu",
    text: "Oceňuji upřímné jednání, individuální přístup a rychlé jednání. Jste moje první volba!",
    isDemo: false,
  },
  {
    name: "Nura A.",
    context: "Recenze na Googlu",
    text: "Pan Petr Pavlát byl velmi profesionální, ochotný a spolehlivý. Celý proces proběhl hladce díky jeho skvělé komunikaci a přístupu. Mohu jen doporučit!",
    isDemo: false,
  },
  {
    name: "Tomáš K.",
    context: "Recenze na Googlu",
    text: "Skvělé služby, profesionální a rychlý makléř.",
    isDemo: false,
  },
  {
    name: "Lenka M.",
    context: "Recenze na Googlu",
    text: "Super, nejlepší z nejlepších.",
    isDemo: false,
  },
  {
    name: "Šárka D.",
    context: "Recenze na Googlu",
    text: "Služby pana Petra Pavláta vřele doporučuji.",
    isDemo: false,
  },
  {
    name: "Barbora S.",
    context: "Recenze na Googlu",
    text: "Perfektní služby, doporučuji.",
    isDemo: false,
  },
];

/** Homepage signpost: the visitor picks a situation and sees how Petr helps. */
export const situations = [
  {
    slug: "prodej",
    label: "Prodávám",
    title: "Každá situace je jiná. Začneme tou Vaší.",
    text: "Nejvíc peněz se ztratí špatně nastavenou cenou, ne při vyjednávání. Nastavíme ji podle skutečných prodejů v okolí.",
  },
  {
    slug: "koupe",
    label: "Kupuji",
    title: "Co Vám prodávající neřekne.",
    text: "Prověřím i to, co v inzerátu nenajdete.",
  },
  {
    slug: "oboji",
    label: "Prodávám i kupuji",
    title: "Nejdřív prodat, nebo koupit?",
    text: "Na pořadí může záviset víc peněz, než čekáte. Obojí hlídám já, Vy máte jeden kontakt.",
  },
  {
    slug: "najem",
    label: "Pronajímám",
    title: "Spolehlivý nájemník a jasná smlouva.",
    text: "Prověřím zájemce, smlouvu chystám s právníkem.",
  },
  {
    slug: "dedictvi",
    label: "Dědím",
    title: "Zdědili jste nemovitost?",
    text: "Prodat, pronajmout, nebo nechat? Každá možnost má jiné daně i náklady.",
  },
  {
    slug: "podil",
    label: "Spoluvlastnický podíl",
    title: "Podíl jde prodat, i když se ostatní nedohodnou.",
    text: "Řeknu Vám otevřeně, jaké máte možnosti.",
  },
  {
    slug: "exekuce",
    label: "Exekuce nebo dluhy",
    title: "Diskrétně a bez hodnocení.",
    text: "Čím dřív se ozvete, tím víc možností obvykle zbývá.",
  },
  {
    slug: "egypt",
    label: "Apartmán v Egyptě",
    title: "Krásný byt u moře od 1,15 milionu.",
    text: "4,5 hodiny letu od Prahy, celý proces v češtině.",
  },
] as const;
