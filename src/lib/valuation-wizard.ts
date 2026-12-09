import { z } from "zod";

/** Čistá logika průvodce odhadem ceny: kroky, validace, uložení rozpracovaného stavu a tělo požadavku. */

export const STORAGE_KEY = "ppr-odhad";

/** Hodnoty jdou do leads.property_type a spoléhají na ně automatizace – neměnit. */
export const propertyTypes = ["Byt", "Dům", "Pozemek", "Komerční", "Jiné"] as const;
export const dispositions = [
  "1+kk",
  "1+1",
  "2+kk",
  "2+1",
  "3+kk",
  "3+1",
  "4+kk",
  "4+1",
  "5+kk a větší",
  "Jiná",
] as const;
export const conditions = ["Novostavba", "Po rekonstrukci", "Dobrý", "Před rekonstrukcí"] as const;

export const steps = [
  { id: "adresa", label: "Adresa" },
  { id: "typ", label: "Typ" },
  { id: "plocha", label: "Plocha" },
  { id: "stav", label: "Stav" },
  { id: "kontakt", label: "Kontakt" },
] as const;
export const lastStep = steps.length - 1;

export interface WizardData {
  location: string;
  type: string;
  disposition: string;
  size: string;
  condition: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  intent: "meeting" | "info";
}

export const emptyData: WizardData = {
  location: "",
  type: "",
  disposition: "",
  size: "",
  condition: "",
  name: "",
  phone: "",
  email: "",
  message: "",
  intent: "meeting",
};

/** Dispozice dává smysl jen u bytu a domu. */
export const hasDisposition = (type: string) => type === "Byt" || type === "Dům";
/** U pozemku se stav neurčuje. */
export const hasCondition = (type: string) => type !== "Pozemek";

// Stejné pravidlo jako leadSchema na serveru.
const emailSchema = z.string().email();
const includes = (list: readonly string[], value: string) => list.includes(value);

/** Chyby jednoho kroku podle názvu pole; prázdný objekt = krok je v pořádku. */
export function validateStep(step: number, d: WizardData, consent = false): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 0) {
    const location = d.location.trim();
    if (location.length < 2) errors["location"] = "Uveďte adresu nebo alespoň obec.";
    else if (location.length > 200) errors["location"] = "Adresa je příliš dlouhá.";
  }
  if (step === 1 && !includes(propertyTypes, d.type)) errors["type"] = "Vyberte typ nemovitosti.";
  if (step === 2) {
    if (hasDisposition(d.type) && !includes(dispositions, d.disposition))
      errors["disposition"] = "Vyberte dispozici.";
    const size = d.size.trim().replace(",", ".");
    if (size && !(/^\d{1,7}(\.\d{1,2})?$/.test(size) && Number(size) > 0))
      errors["size"] = "Zadejte plochu číslem, například 68.";
  }
  if (step === 3 && hasCondition(d.type) && !includes(conditions, d.condition))
    errors["condition"] = "Vyberte stav nemovitosti.";
  if (step === 4) {
    const name = d.name.trim();
    if (name.length < 2 || name.length > 120) errors["name"] = "Vyplňte prosím jméno.";
    const phone = d.phone.trim();
    if (phone.length > 40 || !/^[+\d\s()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 9)
      errors["phone"] = "Zadejte telefon, ať Vám můžu k odhadu rovnou zavolat.";
    const email = d.email.trim();
    if (email.length > 255 || !emailSchema.safeParse(email).success)
      errors["email"] = "Zadejte platný e-mail.";
    if (!consent) errors["consent"] = "Pro odeslání je nutný souhlas se zpracováním údajů.";
  }
  return errors;
}

/** První krok, který ještě není vyplněný správně (před odesláním se ověřuje vše). */
export function firstInvalidStep(d: WizardData, consent: boolean): number {
  return steps.findIndex((_, index) => Object.keys(validateStep(index, d, consent)).length > 0);
}

/** Dispozice a stav nemají vlastní sloupec – jdou na první řádek zprávy. */
export function composeMessage(d: WizardData): string | null {
  const head = [
    hasDisposition(d.type) && d.disposition ? `Dispozice: ${d.disposition}` : "",
    hasCondition(d.type) && d.condition ? `Stav: ${d.condition}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return [head, d.message.trim()].filter(Boolean).join("\n").slice(0, 3000) || null;
}

/** Tělo pro /api/leads – názvy polí drží stávající leadSchema. */
export function buildPayload(
  d: WizardData,
  extra: { attribution: string | null; website: string; meta: Record<string, unknown> },
) {
  return {
    kind: "valuation" as const,
    name: d.name.trim(),
    email: d.email.trim(),
    phone: d.phone.trim(),
    message: composeMessage(d),
    property_slug: null,
    property_type: d.type,
    property_location: d.location.trim(),
    property_size: d.size.trim() || null,
    attribution: extra.attribution,
    intent: d.intent,
    source: "odhad" as const,
    consent: true as const,
    website: extra.website,
    ...extra.meta,
  };
}

/** Uložený stav z localStorage; cokoli nečitelného se zahodí. Souhlas se neukládá nikdy. */
export function parseSaved(raw: string | null): { step: number; data: WizardData } | null {
  if (!raw) return null;
  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== "object" || saved === null) return null;
    const source = (saved as Record<string, unknown>)["data"];
    if (typeof source !== "object" || source === null) return null;
    const values = source as Record<string, unknown>;
    const data: WizardData = { ...emptyData };
    for (const key of Object.keys(emptyData) as (keyof WizardData)[]) {
      const value = values[key];
      if (key === "intent") data.intent = value === "info" ? "info" : "meeting";
      else if (typeof value === "string") data[key] = value.slice(0, 3000);
    }
    const step = Number((saved as Record<string, unknown>)["step"]);
    const wanted = Number.isInteger(step) ? Math.min(Math.max(step, 0), lastStep) : 0;
    // Nepustit dál, než kam jsou předchozí kroky opravdu vyplněné.
    const invalid = steps.findIndex(
      (_, index) => index < wanted && Object.keys(validateStep(index, data)).length > 0,
    );
    return { step: invalid === -1 ? wanted : invalid, data };
  } catch {
    return null;
  }
}

export function serialize(step: number, data: WizardData): string {
  return JSON.stringify({ step, data });
}
