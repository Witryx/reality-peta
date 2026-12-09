import { tracking } from "@/config/site";
import { readConsent } from "./consent";

export type ConversionEvent =
  | "form_submit_contact"
  | "form_submit_valuation"
  | "property_inquiry"
  | "phone_click"
  | "email_click"
  | "whatsapp_click"
  | "guide_download"
  | "view_content";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

type MetaName = "Contact" | "Lead" | "CompleteRegistration" | "Schedule" | "ViewContent";
const metaMap: Partial<Record<ConversionEvent, MetaName>> = {
  form_submit_contact: "Contact",
  form_submit_valuation: "Lead",
  property_inquiry: "Lead",
  guide_download: "CompleteRegistration",
  phone_click: "Contact",
  whatsapp_click: "Contact",
  view_content: "ViewContent",
};

const cookie = (name: string) =>
  document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1] || undefined;

/**
 * Pole pro serverovou kopii události do Meta (Conversions API), která se posílají spolu s formulářem
 * na /api/leads. Server je použije jen se souhlasem s marketingovými cookies. Vrácené meta_event_id
 * se pak předá do track(), aby Meta prohlížečovou a serverovou událost spárovala.
 */
/** `schedule` = žádost o prohlídku nebo hovor: Meta ji dostane jako událost Schedule. */
export function metaServerFields(event: ConversionEvent, schedule = false) {
  if (typeof window === "undefined") return {};
  return {
    meta_event: schedule
      ? ("Schedule" as const)
      : (metaMap[event] as Exclude<MetaName, "ViewContent"> | undefined),
    meta_event_id: crypto.randomUUID(),
    meta_consent: readConsent()?.marketing === true,
    meta_fbp: cookie("_fbp"),
    meta_fbc: cookie("_fbc"),
    meta_source_url: location.href,
  };
}

/** Telefon do mezinárodního tvaru (+420…), jak ho chce Google. */
export function toE164(phone?: string | null) {
  const d = (phone || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
  if (!d) return undefined;
  if (d.startsWith("+")) return d;
  return d.length === 9 ? `+420${d}` : undefined;
}

/**
 * Jediný bod pro měření. Konverze Google Ads se odešle vždy – bez souhlasu jen
 * jako anonymní signál bez cookies (pokročilý režim souhlasu). E-mail a telefon
 * (rozšířené konverze; gtag je před odesláním zahashuje) jdou jen se souhlasem
 * s marketingovými cookies. Ostatní nástroje (dataLayer, GA4, Meta) jen se souhlasem.
 */
export function track(
  event: ConversionEvent,
  params: Record<string, string | number | undefined> = {},
  user?: { email?: string | null; phone?: string | null },
  eventId?: string,
  schedule = false,
) {
  if (typeof window === "undefined") return;
  const consent = readConsent();

  const label = tracking.googleAdsConversions[event];
  if (window.gtag && tracking.googleAdsId && label) {
    if (consent?.marketing && user) {
      const email = user.email?.trim().toLowerCase() || undefined;
      const phone_number = toE164(user.phone);
      if (email || phone_number) window.gtag("set", "user_data", { email, phone_number });
    }
    window.gtag("event", "conversion", { send_to: `${tracking.googleAdsId}/${label}` });
  }

  if (!consent || (!consent.analytics && !consent.marketing)) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });

  if (consent.analytics && window.gtag && tracking.ga4Id) {
    window.gtag("event", event, params);
  }
  if (consent.marketing) {
    if (window.fbq && tracking.metaPixelId) {
      const m = schedule ? "Schedule" : metaMap[event];
      // Stejné eventID jako u serverové kopie (Conversions API) – Meta je spáruje a nezapočítá dvakrát.
      if (m)
        window.fbq("track", m, { content_name: event }, eventId ? { eventID: eventId } : undefined);
      else window.fbq("trackCustom", event);
    }
  }
}
