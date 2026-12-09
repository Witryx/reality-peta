import { createHash } from "node:crypto";
import { tracking } from "@/config/site";
import { toE164 } from "@/lib/analytics";

/**
 * Server copy of a form conversion for Meta Conversions API. The browser pixel sends the same
 * event with the same event_id, so Meta deduplicates them; the server copy still arrives when
 * an ad blocker or iOS stops the pixel. Sent only with marketing consent and only when the
 * hosting environment has META_CAPI_TOKEN. A failure never blocks saving the lead.
 */
export type MetaLead = {
  email: string;
  phone?: string | null | undefined;
  meta_event?: "Contact" | "Lead" | "CompleteRegistration" | "Schedule" | undefined;
  meta_event_id?: string | undefined;
  meta_consent?: boolean | undefined;
  meta_fbp?: string | undefined;
  meta_fbc?: string | undefined;
  meta_source_url?: string | undefined;
};

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function metaPayload(
  lead: MetaLead,
  clientIp: string | undefined,
  userAgent: string | null,
  now = Date.now(),
) {
  if (!lead.meta_consent || !lead.meta_event || !lead.meta_event_id) return null;
  const phone = toE164(lead.phone)?.replace("+", "");
  return {
    data: [
      {
        event_name: lead.meta_event,
        event_time: Math.floor(now / 1000),
        event_id: lead.meta_event_id,
        action_source: "website",
        event_source_url: lead.meta_source_url,
        user_data: {
          em: [sha256(lead.email.trim().toLowerCase())],
          ...(phone ? { ph: [sha256(phone)] } : {}),
          ...(clientIp ? { client_ip_address: clientIp } : {}),
          ...(userAgent ? { client_user_agent: userAgent } : {}),
          ...(lead.meta_fbp ? { fbp: lead.meta_fbp } : {}),
          ...(lead.meta_fbc ? { fbc: lead.meta_fbc } : {}),
        },
      },
    ],
  };
}

export async function sendMetaLead(lead: MetaLead, request: Request) {
  const token = process.env["META_CAPI_TOKEN"]?.trim();
  if (!token || !tracking.metaPixelId) return;
  // Only for Meta's matching, not for any security decision.
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  const payload = metaPayload(lead, clientIp, request.headers.get("user-agent"));
  if (!payload) return;
  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${tracking.metaPixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) console.error("Meta CAPI", res.status, (await res.text()).slice(0, 300));
  } catch (error) {
    console.error("Meta CAPI", error);
  }
}
