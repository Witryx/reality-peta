import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { metaPayload } from "./meta-capi.server";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

describe("metaPayload", () => {
  const lead = {
    email: " Jana@Example.cz ",
    phone: "777 123 456",
    meta_event: "Lead" as const,
    meta_event_id: "abc-123",
    meta_consent: true,
    meta_fbp: "fb.1.1.2",
  };

  it("hashes contacts and keeps the browser event id for deduplication", () => {
    const p = metaPayload(lead, "1.2.3.4", "UA", 1_000_000)!;
    const e = p.data[0]!;
    expect(e.event_name).toBe("Lead");
    expect(e.event_id).toBe("abc-123");
    expect(e.event_time).toBe(1000);
    expect(e.user_data.em).toEqual([sha("jana@example.cz")]);
    expect(e.user_data.ph).toEqual([sha("420777123456")]);
    expect(e.user_data.fbp).toBe("fb.1.1.2");
  });

  it("sends nothing without marketing consent or event id", () => {
    expect(metaPayload({ ...lead, meta_consent: false }, undefined, null)).toBeNull();
    expect(metaPayload({ ...lead, meta_event_id: undefined }, undefined, null)).toBeNull();
  });
});
