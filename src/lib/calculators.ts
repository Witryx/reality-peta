/** Čisté výpočty pro kalkulačky na webu. Bez sazeb, ceníků a provizí – vše zadává návštěvník. */

export interface MortgageInput {
  price: number;
  ownFunds: number;
  /** Roční úroková sazba v procentech (p. a.). */
  ratePct: number;
  years: number;
}

export interface MortgageYear {
  year: number;
  /** Zbývající jistina na konci roku. */
  balance: number;
  /** Úrok zaplacený od začátku do konce roku. */
  interestPaid: number;
}

export interface MortgageResult {
  principal: number;
  monthly: number;
  totalPaid: number;
  totalInterest: number;
  /** Rok 0 = začátek, poslední rok = doplaceno. */
  series: MortgageYear[];
}

/** Anuitní splátka. Vrací null, když ze vstupů úvěr nevychází (nulová cena, vlastní zdroje ≥ cena…). */
export function calcMortgage({
  price,
  ownFunds,
  ratePct,
  years,
}: MortgageInput): MortgageResult | null {
  if (![price, ownFunds, ratePct, years].every(Number.isFinite)) return null;
  const months = Math.round(years * 12);
  const principal = price - ownFunds;
  if (ownFunds < 0 || ratePct < 0 || months < 1 || principal <= 0) return null;

  const rate = ratePct / 100 / 12;
  const monthly =
    rate === 0 ? principal / months : (principal * rate) / (1 - Math.pow(1 + rate, -months));

  const series: MortgageYear[] = [{ year: 0, balance: principal, interestPaid: 0 }];
  let balance = principal;
  let interestPaid = 0;
  for (let month = 1; month <= months; month++) {
    const interest = balance * rate;
    interestPaid += interest;
    balance -= monthly - interest;
    if (month % 12 === 0 || month === months)
      series.push({ year: month / 12, balance: Math.max(0, balance), interestPaid });
  }
  const totalPaid = monthly * months;
  return { principal, monthly, totalPaid, totalInterest: totalPaid - principal, series };
}

export type SaleTaxOutcome = "exempt" | "not_exempt" | "assess";
export type YesNoUnsure = "yes" | "no" | "unsure";

export interface SaleTaxInput {
  /** Je nebo byla nemovitost v obchodním majetku. */
  businessAssets: YesNoUnsure;
  /** Prodej byl sjednán předem smlouvou o smlouvě budoucí. */
  futureContract: YesNoUnsure;
  /** Rodinný dům nebo byt (jednotka bez nebytového prostoru), ve kterém má prodávající bydliště. */
  home: boolean;
  /** Bydliště v něm nejméně 2 roky bezprostředně před prodejem. */
  livedTwoYears: boolean;
  /** Nabytí vlastnického práva před 1. 1. 2021. */
  acquiredBefore2021: boolean;
  /** Celé roky od nabytí vlastnického práva do prodeje. */
  yearsOwned: number;
  /** direct = zděděno po příbuzném v řadě přímé nebo po manželovi. */
  inherited: "no" | "direct" | "other";
  /** Roky, po které nemovitost prokazatelně vlastnil zůstavitel (jen pro inherited = direct). */
  deceasedYears: number;
  /** Získané peníze půjdou na obstarání vlastní bytové potřeby. */
  proceedsForHousing: YesNoUnsure;
}

/**
 * Orientační test osvobození příjmu z prodeje nemovitosti u fyzické osoby.
 * Zdroj: § 4 odst. 1 písm. a) a b) zákona č. 586/1992 Sb., o daních z příjmů,
 * https://www.zakonyprolidi.cz/cs/1992-586#p4 (znění účinné 1. 8. – 31. 12. 2026, ověřeno 9. 12. 2026).
 * Co zákon výslovně neřeší nebo co nejde z dotazníku poznat, vrací „assess“.
 */
export function saleTaxOutcome(a: SaleTaxInput): SaleTaxOutcome {
  // § 4 odst. 1 písm. a) body 1 a 3, písm. b) body 1 a 3 (#p4-1-a, #p4-1-b): obchodní majetek
  // osvobození vylučuje po dobu 2, resp. 10 let od vyřazení. Lhůty tu nepočítáme → posoudit.
  if (a.businessAssets !== "no") return "assess";
  // § 4 odst. 1 písm. a) bod 2, písm. b) bod 2: „budoucí prodej“ sjednaný ve lhůtě osvobození ruší.
  if (a.futureContract !== "no") return "assess";

  // § 4 odst. 1 písm. a) věta první (#p4-1-a): „pokud v něm prodávající měl bydliště nejméně
  // po dobu 2 let bezprostředně před prodejem“.
  if (a.home && a.livedTwoYears) return "exempt";

  if (a.proceedsForHousing === "unsure") return "assess";
  // § 4 odst. 1 písm. a) věta druhá (#p4-1-a): bydliště kratší 2 let „a použije-li získané
  // prostředky na obstarání vlastní bytové potřeby“. Lhůty a oznámení: § 4b odst. 2 a 3 (#p4b).
  if (a.home && a.proceedsForHousing === "yes") return "exempt";

  if (!Number.isFinite(a.yearsOwned) || a.yearsOwned < 0) return "assess";

  if (a.acquiredBefore2021) {
    // Čl. IV bod 2 přechodných ustanovení zákona č. 386/2020 Sb.
    // (https://www.zakonyprolidi.cz/cs/2020-386, účinnost čl. III a IV od 1. 1. 2021):
    // na nemovitost nabytou před 1. 1. 2021 se použije § 4 odst. 1 písm. b) v dřívějším znění,
    // tedy lhůta 5 let (čl. III bod 2 mění „5“ na „10“).
    if (a.yearsOwned > 5) return "exempt";
    // Ostatní pravidla dřívějšího znění (dědění, bytová potřeba) nejsou ověřena → posoudit.
    return "assess";
  }

  // § 4 odst. 1 písm. b) věta třetí (#p4-1-b): „doba 10 let se zkracuje o dobu, po kterou byly
  // tyto nemovité věci prokazatelně ve vlastnictví zůstavitele“, jen u zůstavitele, „který byl
  // příbuzným v řadě přímé nebo manželem“.
  let counted = a.yearsOwned;
  if (a.inherited === "direct") {
    if (!Number.isFinite(a.deceasedYears) || a.deceasedYears < 0) return "assess";
    counted += a.deceasedYears;
  }
  // § 4 odst. 1 písm. b) věta první (#p4-1-b): „přesáhne-li doba mezi nabytím vlastnického práva
  // … a jejich prodejem … dobu 10 let“.
  if (counted > 10) return "exempt";
  // Celé roky nerozliší „přesně 10 let“ od „přes 10 let“ → posoudit.
  if (counted === 10) return "assess";

  // § 4 odst. 1 písm. b) věta druhá (#p4-1-b): doba nepřesáhne 10 let „a použije-li poplatník
  // získané prostředky na obstarání vlastní bytové potřeby“. Lhůty a oznámení: § 4b odst. 2 a 3.
  if (a.proceedsForHousing === "yes") return "exempt";

  return "not_exempt";
}
