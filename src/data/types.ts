/**
 * Sdílený model veřejných nabídek a administrace.
 * PostgreSQL ukládá tato pole v properties.data (JSONB), včetně pořadí galerie.
 * Publikace, verze a interní metadata jsou oddělené od veřejného modelu.
 */
/** upcoming = „Připravuji“: na webu jen jako upoutávka (bez ceny a detailu). */
export type PropertyStatus = "active" | "reserved" | "sold" | "upcoming";
export type OfferType = "sale" | "rent";
export const propertyTypes = [
  "byt",
  "dům",
  "pozemek",
  "komerční",
  "chata",
  "chalupa",
  "garáž",
  "atypický",
  "usedlost",
  "statek",
  "ostatní",
] as const;
export type PropertyType = (typeof propertyTypes)[number];

export interface NearbyPlace {
  category:
    | "school"
    | "kindergarten"
    | "groceries"
    | "post_office"
    | "doctor"
    | "pharmacy"
    | "transport"
    | "park"
    | "other";
  name: string;
  address?: string;
  /** Ručně ověřená vzdálenost od nemovitosti v metrech. */
  distanceMeters: number;
  distanceType: "walking" | "straight_line";
}

export interface PropertyImage {
  src: string;
  alt: string;
  /** Pořadí v galerii (0 = titulní fotka). */
  position: number;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  status: PropertyStatus;
  offerType: OfferType;
  propertyType: PropertyType;
  disposition: string; // např. "3+kk"
  location: { city: string; district: string; street?: string; lat?: number; lng?: number };
  /** Trh: cz = Česko (výchozí), egypt = nemovitosti v Egyptě */
  market?: "cz" | "egypt";
  price: number | null; // null = cena na vyžádání
  /** Volitelná cena v eurech (hlavně Egypt). Když je vyplněná, web ukáže eura a orientačně Kč. */
  priceEur?: number;
  priceNote?: string;
  /** Volitelný popis záloh, např. měsíčních služeb a energií u pronájmu. */
  advancePayments?: string;
  area: number; // m² užitné plochy
  landArea?: number;
  floor?: string;
  ownership: string;
  condition: string;
  energyClass: string; // A–G, "pending" = G do dodání průkazu, "—" = neuvedeno
  building?: string;
  /** Majitelem zadaný termín, např. „Ihned“, „Od 1. 12. 2026“ nebo „Dohodou“. */
  availableFrom?: string;
  perex: string;
  description: string[]; // odstavce
  features: string[];
  /** Vlastní pojmenované řádky v podsekci Další parametry. */
  additionalParameters?: { label: string; value: string }[];
  images: PropertyImage[];
  videoUrl?: string;
  matterportUrl?: string;
  nearbyPlaces?: NearbyPlace[];
  featured: boolean;
  sortOrder: number;
  /** Tajný klíč sdíleného odkazu na připravovanou nabídku (?klic=…). Nikdy se neposílá veřejně. */
  shareKey?: string;
  publishedAt: string; // ISO datum
  /** Kdy nabídka přešla na „Prodáno“ (ISO čas). Nastavuje server při uložení, ne formulář. */
  soldAt?: string;
  /** true = ukázková data, ne reálná nabídka */
  isDemo: boolean;
}

export const statusLabel: Record<PropertyStatus, string> = {
  active: "Aktivní",
  reserved: "Rezervováno",
  sold: "Prodáno",
  upcoming: "Připravuji",
};

export const marketLabel: Record<NonNullable<Property["market"]>, string> = {
  cz: "Česko",
  egypt: "Egypt",
};

/** Rounded Czech amount for "cca …" next to a euro price, e.g. "cca 1,7 mil. Kč". */
export function approxCzk(price: number) {
  if (price >= 1_000_000)
    return `cca ${(Math.round(price / 100_000) / 10).toLocaleString("cs-CZ")} mil. Kč`;
  return `cca ${Math.round(price / 1000).toLocaleString("cs-CZ")} tis. Kč`;
}

/**
 * Rate for the orientational euro price of Egypt listings. Deliberately a bit below the
 * market rate and rounded up, so paying in euros always comes out slightly dearer than in CZK.
 */
export const EGYPT_EUR_RATE = 24;

/** Euro amount for an Egypt listing: the one set in admin, otherwise CZK / rate rounded up to 1 000 €. */
export function egyptEur(p: Property) {
  if (p.priceEur) return p.priceEur;
  if (!p.price) return null;
  return Math.ceil(p.price / EGYPT_EUR_RATE / 1000) * 1000;
}

/** Dny, po které nově zveřejněná aktivní nabídka nese štítek „Novinka“ a řadí se dopředu (14 = jen opravdu čerstvé). */
export const NEW_LISTING_DAYS = 14;
/** Aktivní nabídka zveřejněná v posledních 14 dnech (podle data zveřejnění v adminu). */
export function isNewListing(p: Property, now = Date.now()) {
  if (p.status !== "active") return false;
  const published = Date.parse(p.publishedAt);
  return Number.isFinite(published) && now - published < NEW_LISTING_DAYS * 86_400_000;
}

export function formatPrice(p: Property) {
  if (p.market === "egypt" && p.price) {
    const eur = egyptEur(p);
    const czk = new Intl.NumberFormat("cs-CZ").format(p.price) + " Kč";
    const value = eur ? `${czk} (${new Intl.NumberFormat("cs-CZ").format(eur)} €)` : czk;
    return p.offerType === "rent" ? `${value} / měsíc` : value;
  }
  if (p.priceEur) {
    const eur = new Intl.NumberFormat("cs-CZ").format(p.priceEur) + " €";
    const value = p.price ? `${eur} (${approxCzk(p.price)})` : eur;
    return p.offerType === "rent" ? `${value} / měsíc` : value;
  }
  if (p.price === null) return "Cena na vyžádání";
  const v = new Intl.NumberFormat("cs-CZ").format(p.price) + " Kč";
  return p.offerType === "rent" ? `${v} / měsíc` : v;
}

const RECENT_SALE_DAYS = 14;
/** Sold within the last 14 days: still shown on the homepage as a fresh result. */
export function isRecentSale(p: Property, now = Date.now()): boolean {
  return (
    p.status === "sold" &&
    now - (p.soldAt ? Date.parse(p.soldAt) || 0 : 0) < RECENT_SALE_DAYS * 24 * 60 * 60 * 1000
  );
}
