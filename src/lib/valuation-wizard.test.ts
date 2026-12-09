import { describe, expect, it } from "vitest";
import { leadSchema } from "@/server/validation";
import {
  buildPayload,
  composeMessage,
  emptyData,
  firstInvalidStep,
  parseSaved,
  serialize,
  validateStep,
  type WizardData,
} from "./valuation-wizard";

const full: WizardData = {
  location: "Hvězdova 1716/2b, Praha 4",
  type: "Byt",
  disposition: "3+kk",
  size: "68",
  condition: "Dobrý",
  name: "Jana Nováková",
  phone: "+420 777 123 456",
  email: "jana@example.cz",
  message: "Zvažuji prodej na jaře.",
  intent: "meeting",
};
const extra = { attribution: "google / cpc", website: "", meta: { meta_event_id: "abc" } };

describe("validateStep", () => {
  it("accepts a free-text locality and rejects an empty address", () => {
    expect(validateStep(0, { ...emptyData, location: "Praha 6" })).toEqual({});
    expect(validateStep(0, { ...emptyData, location: " " })).toHaveProperty("location");
  });

  it("allows only the existing property type values", () => {
    expect(validateStep(1, { ...emptyData, type: "Komerční" })).toEqual({});
    expect(validateStep(1, { ...emptyData, type: "Chata" })).toHaveProperty("type");
  });

  it("asks for a disposition only for flats and houses and checks the area", () => {
    expect(validateStep(2, { ...emptyData, type: "Byt" })).toHaveProperty("disposition");
    expect(validateStep(2, { ...emptyData, type: "Pozemek" })).toEqual({});
    expect(validateStep(2, { ...emptyData, type: "Pozemek", size: "asi 800" })).toHaveProperty(
      "size",
    );
    expect(validateStep(2, { ...emptyData, type: "Pozemek", size: "812,5" })).toEqual({});
    expect(validateStep(2, { ...emptyData, type: "Pozemek", size: "0" })).toHaveProperty("size");
  });

  it("does not ask for the condition of a plot", () => {
    expect(validateStep(3, { ...emptyData, type: "Dům" })).toHaveProperty("condition");
    expect(validateStep(3, { ...emptyData, type: "Pozemek" })).toEqual({});
  });

  it("requires name, phone, e-mail and consent on the contact step", () => {
    expect(Object.keys(validateStep(4, emptyData)).sort()).toEqual([
      "consent",
      "email",
      "name",
      "phone",
    ]);
    expect(validateStep(4, { ...full, phone: "777 123" }, true)).toHaveProperty("phone");
    expect(validateStep(4, full, true)).toEqual({});
    expect(firstInvalidStep(full, true)).toBe(-1);
    expect(firstInvalidStep({ ...full, type: "" }, true)).toBe(1);
  });
});

describe("buildPayload", () => {
  it("keeps the field names and values the lead endpoint expects", () => {
    const payload = buildPayload(full, extra);
    expect(payload).toEqual({
      kind: "valuation",
      name: "Jana Nováková",
      email: "jana@example.cz",
      phone: "+420 777 123 456",
      message: "Dispozice: 3+kk · Stav: Dobrý\nZvažuji prodej na jaře.",
      property_slug: null,
      property_type: "Byt",
      property_location: "Hvězdova 1716/2b, Praha 4",
      property_size: "68",
      attribution: "google / cpc",
      intent: "meeting",
      source: "odhad",
      consent: true,
      website: "",
      meta_event_id: "abc",
    });
    expect(leadSchema.safeParse(payload).success).toBe(true);
  });

  it("leaves out disposition and condition where they do not apply", () => {
    const plot = { ...full, type: "Pozemek", message: "" };
    expect(composeMessage(plot)).toBeNull();
    expect(composeMessage({ ...full, message: "" })).toBe("Dispozice: 3+kk · Stav: Dobrý");
    expect(composeMessage({ ...full, message: "x".repeat(4000) })).toHaveLength(3000);
    expect(leadSchema.safeParse(buildPayload(plot, extra)).success).toBe(true);
  });
});

describe("parseSaved", () => {
  it("restores a saved draft", () => {
    expect(parseSaved(serialize(3, full))).toEqual({ step: 3, data: full });
  });

  it("ignores broken data and never trusts the saved step blindly", () => {
    expect(parseSaved(null)).toBeNull();
    expect(parseSaved("{oops")).toBeNull();
    expect(parseSaved('"text"')).toBeNull();
    expect(parseSaved(JSON.stringify({ step: 4, data: { location: "Praha", type: 5 } }))).toEqual({
      step: 1,
      data: { ...emptyData, location: "Praha" },
    });
    expect(parseSaved(JSON.stringify({ step: 99, data: full }))?.step).toBe(4);
  });
});
